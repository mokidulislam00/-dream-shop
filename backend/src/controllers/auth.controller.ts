import { Request, Response } from "express";
import bcrypt from "bcryptjs";

import User from "../models/User";
import {
  RegisterInput,
  LoginInput,
  EmailOnlyInput,
  VerifyEmailInput,
  ResetPasswordInput,
} from "../utils/validation";
import {
  sendAuthCookie,
  clearAuthCookie,
  formatUserResponse,
} from "../utils/user.helpers";
import { sendEmail } from "../utils/email.helpers";
import { welcomeEmailTemplate } from "../templates/email.templates";
import {
  checkCode,
  isEmailVerificationRequired,
  sendCode,
} from "../utils/verification.helpers";

// Best-effort welcome email. A delivery failure never affects the account.
const sendWelcomeEmail = async (
  email: string,
  fullName: string
): Promise<void> => {
  try {
    await sendEmail({
      to: email,
      subject: "Welcome to Dream Shop!",
      html: welcomeEmailTemplate(fullName),
      text: `Hi ${fullName},
Welcome to Dream Shop!
Your account has been created successfully.
Thank you for joining our shopping community.
Best Regards,
Dream Shop Team`,
    });

    console.log(`[EMAIL] Welcome email sent to ${email}`);
  } catch (emailError) {
    console.error("[EMAIL] Welcome email delivery failed:", emailError);
  }
};

// Register new customer
export const register = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { fullName, email, password } = req.body as RegisterInput;

    const verificationRequired = isEmailVerificationRequired();

    const existingUser = await User.findOne({ email });

    // Someone who registered but never confirmed their email may register
    // again. Their pending details are replaced and a new code is sent.
    const isPendingRegistration =
      verificationRequired &&
      existingUser !== null &&
      existingUser.emailVerified === false;

    if (existingUser && !isPendingRegistration) {
      res.status(409).json({
        success: false,
        message: "An account with this email already exists",
      });
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    let user;

    if (existingUser && isPendingRegistration) {
      existingUser.fullName = fullName;
      existingUser.password = hashedPassword;
      await existingUser.save();
      user = existingUser;
    } else {
      user = await User.create({
        fullName,
        email,
        password: hashedPassword,
        role: "customer",
        emailVerified: !verificationRequired,
      });
    }

    // The account is only usable after the email address is confirmed.
    if (verificationRequired) {
      const delivery = await sendCode(
        user.email,
        user.fullName,
        "verify_email"
      );

      res.status(201).json({
        success: true,
        message:
          "Account created. Enter the 6-digit code we emailed you to verify your email address.",
        requiresVerification: true,
        email: user.email,
        emailSent: delivery.emailSent,
        retryAfterSeconds: delivery.retryAfterSeconds,
      });
      return;
    }

    await sendWelcomeEmail(user.email, user.fullName);

    // Send authentication cookie using the shared cookie configuration.
    sendAuthCookie(
      res,
      user._id.toString(),
      user.tokenVersion
    );

    res.status(201).json({
      success: true,
      message: "Account created successfully",
      requiresVerification: false,
      user: formatUserResponse(user),
    });
  } catch (error) {
    const mongoError = error as { code?: number };

    if (mongoError.code === 11000) {
      res.status(409).json({
        success: false,
        message: "An account with this email already exists",
      });
      return;
    }

    console.error("Registration error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to create account",
    });
  }
};

// Confirm an email address with the 6-digit code, then sign the customer in
export const verifyEmail = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { email, code } = req.body as VerifyEmailInput;

    const result = await checkCode(email, "verify_email", code);

    if (result.status === "locked") {
      res.status(429).json({
        success: false,
        message:
          "Too many incorrect attempts. Please request a new code.",
      });
      return;
    }

    if (result.status === "expired") {
      res.status(400).json({
        success: false,
        message:
          "This code is invalid or has expired. Please request a new code.",
      });
      return;
    }

    if (result.status === "invalid") {
      res.status(400).json({
        success: false,
        message: "That code is not correct.",
        attemptsLeft: result.attemptsLeft,
      });
      return;
    }

    const user = await User.findOne({ email });

    if (!user) {
      res.status(400).json({
        success: false,
        message:
          "This code is invalid or has expired. Please request a new code.",
      });
      return;
    }

    if (user.emailVerified === false) {
      user.emailVerified = true;
      await user.save();

      await sendWelcomeEmail(user.email, user.fullName);
    }

    if (user.accountStatus !== "active") {
      res.status(403).json({
        success: false,
        message: "Your account is blocked",
      });
      return;
    }

    sendAuthCookie(
      res,
      user._id.toString(),
      user.tokenVersion
    );

    res.status(200).json({
      success: true,
      message: "Email verified successfully",
      user: formatUserResponse(user),
    });
  } catch (error) {
    console.error("Verify email error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to verify email",
    });
  }
};

const SENT_IF_EXISTS =
  "If an account is waiting for this step, we have sent a code to this email address.";

// Send a new verification code. The reply is the same whether or not the
// account exists, so addresses cannot be probed.
export const resendVerification = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { email } = req.body as EmailOnlyInput;

    if (isEmailVerificationRequired()) {
      const user = await User.findOne({ email });

      if (user && user.emailVerified === false) {
        await sendCode(user.email, user.fullName, "verify_email");
      }
    }

    res.status(200).json({
      success: true,
      message: SENT_IF_EXISTS,
    });
  } catch (error) {
    console.error("Resend verification error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to send a code right now",
    });
  }
};

// Start a password reset: email a 6-digit code. Same reply for every address.
export const forgotPassword = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { email } = req.body as EmailOnlyInput;

    const user = await User.findOne({ email });

    if (user) {
      await sendCode(user.email, user.fullName, "reset_password");
    }

    res.status(200).json({
      success: true,
      message:
        "If an account exists for this email address, we have sent a code to it.",
    });
  } catch (error) {
    console.error("Forgot password error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to send a code right now",
    });
  }
};

// Finish a password reset with the emailed code
export const resetPassword = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { email, code, newPassword } =
      req.body as ResetPasswordInput;

    const result = await checkCode(email, "reset_password", code);

    if (result.status === "locked") {
      res.status(429).json({
        success: false,
        message:
          "Too many incorrect attempts. Please request a new code.",
      });
      return;
    }

    if (result.status === "expired") {
      res.status(400).json({
        success: false,
        message:
          "This code is invalid or has expired. Please request a new code.",
      });
      return;
    }

    if (result.status === "invalid") {
      res.status(400).json({
        success: false,
        message: "That code is not correct.",
        attemptsLeft: result.attemptsLeft,
      });
      return;
    }

    const user = await User.findOne({ email });

    if (!user) {
      res.status(400).json({
        success: false,
        message:
          "This code is invalid or has expired. Please request a new code.",
      });
      return;
    }

    user.password = await bcrypt.hash(newPassword, 12);

    // Sign out every existing session
    user.tokenVersion += 1;

    // Receiving the code proves the person owns this email address
    user.emailVerified = true;

    await user.save();

    res.status(200).json({
      success: true,
      message:
        "Your password has been changed. Please sign in with your new password.",
    });
  } catch (error) {
    console.error("Reset password error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to reset password",
    });
  }
};

// Login user
export const login = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { email, password } = req.body as LoginInput;

    const user = await User.findOne({ email }).select("+password");

    if (!user) {
      res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
      return;
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordValid) {
      res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
      return;
    }

    // The password is right, but the email address was never confirmed.
    if (
      isEmailVerificationRequired() &&
      user.emailVerified === false
    ) {
      res.status(403).json({
        success: false,
        message: "Please verify your email address to sign in",
        requiresVerification: true,
        email: user.email,
      });
      return;
    }

    if (user.accountStatus !== "active") {
      res.status(403).json({
        success: false,
        message: "Your account is blocked",
      });
      return;
    }

    sendAuthCookie(
      res,
      user._id.toString(),
      user.tokenVersion
    );

    res.status(200).json({
      success: true,
      message: "Login successful",
      user: formatUserResponse(user),
    });
  } catch (error) {
    console.error("Login error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to login",
    });
  }
};

// Logout user
export const logout = (
  _req: Request,
  res: Response
): void => {
  clearAuthCookie(res);

  res.status(200).json({
    success: true,
    message: "Logout successful",
  });
};

// Get current authenticated user
export const getMe = async (
  _req: Request,
  res: Response
): Promise<void> => {
  try {
    const user = res.locals.user;

    if (!user) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });
      return;
    }

    res.status(200).json({
      success: true,
      user: formatUserResponse(user),
    });
  } catch (error) {
    console.error("Get current user error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve user information",
    });
  }
};
