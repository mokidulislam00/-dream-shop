import crypto from "crypto";

import VerificationCode, {
  CodePurpose,
} from "../models/VerificationCode";
import { sendEmail } from "./email.helpers";
import {
  codeEmailSubject,
  codeEmailTemplate,
  codeEmailText,
} from "../templates/verification.email.templates";

// ==========================================
// EMAIL CODE HELPERS
// ==========================================

export const CODE_TTL_MINUTES = 10;
export const RESEND_COOLDOWN_SECONDS = 60;
export const MAX_CODE_ATTEMPTS = 5;

// Email verification is on unless REQUIRE_EMAIL_VERIFICATION=false.
// (Switch it off if email delivery stops working, so that new customers
// are not locked out of registering.)
export const isEmailVerificationRequired = (): boolean =>
  process.env.REQUIRE_EMAIL_VERIFICATION?.trim().toLowerCase() !== "false";

const hashCode = (
  email: string,
  purpose: CodePurpose,
  code: string
): string => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET is not configured");
  }

  return crypto
    .createHmac("sha256", secret)
    .update(`${purpose}:${email}:${code}`)
    .digest("hex");
};

const generateCode = (): string =>
  crypto.randomInt(0, 1000000).toString().padStart(6, "0");

type IssueResult =
  | { issued: true; code: string }
  | { issued: false; retryAfterSeconds: number };

// Creates (or replaces) the code for this email and purpose.
// Refuses while the previous code was sent less than a minute ago.
const issueCode = async (
  email: string,
  purpose: CodePurpose
): Promise<IssueResult> => {
  const now = Date.now();
  const existing = await VerificationCode.findOne({ email, purpose });

  if (existing) {
    const elapsedSeconds =
      (now - existing.lastSentAt.getTime()) / 1000;

    if (elapsedSeconds < RESEND_COOLDOWN_SECONDS) {
      return {
        issued: false,
        retryAfterSeconds: Math.ceil(
          RESEND_COOLDOWN_SECONDS - elapsedSeconds
        ),
      };
    }
  }

  const code = generateCode();

  await VerificationCode.findOneAndUpdate(
    { email, purpose },
    {
      codeHash: hashCode(email, purpose, code),
      attempts: 0,
      expiresAt: new Date(now + CODE_TTL_MINUTES * 60 * 1000),
      lastSentAt: new Date(now),
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  return { issued: true, code };
};

export interface CodeDelivery {
  // False only when the email provider rejected the message
  emailSent: boolean;
  retryAfterSeconds: number;
}

// Creates a code and emails it. A failed email does not throw: the code
// is discarded so the person can ask for a new one straight away.
export const sendCode = async (
  email: string,
  fullName: string,
  purpose: CodePurpose
): Promise<CodeDelivery> => {
  const issued = await issueCode(email, purpose);

  if (!issued.issued) {
    return {
      emailSent: true,
      retryAfterSeconds: issued.retryAfterSeconds,
    };
  }

  try {
    await sendEmail({
      to: email,
      subject: codeEmailSubject(purpose),
      html: codeEmailTemplate(
        fullName,
        issued.code,
        purpose,
        CODE_TTL_MINUTES
      ),
      text: codeEmailText(
        fullName,
        issued.code,
        purpose,
        CODE_TTL_MINUTES
      ),
    });

    console.log(`[EMAIL] ${purpose} code sent to ${email}`);

    return {
      emailSent: true,
      retryAfterSeconds: RESEND_COOLDOWN_SECONDS,
    };
  } catch (error) {
    console.error(`[EMAIL] ${purpose} code delivery failed:`, error);

    await VerificationCode.deleteOne({ email, purpose });

    return { emailSent: false, retryAfterSeconds: 0 };
  }
};

export type CheckResult =
  | { status: "ok" }
  | { status: "invalid"; attemptsLeft: number }
  | { status: "expired" }
  | { status: "locked" };

// Checks a submitted code. A correct code is consumed (single use).
// Wrong guesses are counted; after MAX_CODE_ATTEMPTS the code is locked
// and a new one must be requested.
export const checkCode = async (
  email: string,
  purpose: CodePurpose,
  code: string
): Promise<CheckResult> => {
  const record = await VerificationCode.findOne({ email, purpose });

  if (!record || record.expiresAt.getTime() < Date.now()) {
    return { status: "expired" };
  }

  if (record.attempts >= MAX_CODE_ATTEMPTS) {
    return { status: "locked" };
  }

  const expected = Buffer.from(record.codeHash, "hex");
  const actual = Buffer.from(hashCode(email, purpose, code), "hex");

  const matches =
    expected.length === actual.length &&
    crypto.timingSafeEqual(expected, actual);

  if (!matches) {
    const updated = await VerificationCode.findOneAndUpdate(
      { _id: record._id },
      { $inc: { attempts: 1 } },
      { new: true }
    );

    const attempts = updated?.attempts ?? record.attempts + 1;

    return attempts >= MAX_CODE_ATTEMPTS
      ? { status: "locked" }
      : {
          status: "invalid",
          attemptsLeft: MAX_CODE_ATTEMPTS - attempts,
        };
  }

  await VerificationCode.deleteOne({ _id: record._id });

  return { status: "ok" };
};
