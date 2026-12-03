import { api } from "./api";
import type { MessageResponse } from "@/types/api";
import type { User } from "@/types/models";

export interface RegisterInput {
  fullName: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

// With email verification on, registering does not sign the customer in:
// a 6-digit code is emailed first.
export type RegisterResult =
  | { requiresVerification: false; user: User }
  | {
      requiresVerification: true;
      email: string;
      // False only when the email provider rejected the message
      emailSent: boolean;
      retryAfterSeconds: number;
    };

interface RegisterResponse {
  requiresVerification?: boolean;
  user?: User;
  email?: string;
  emailSent?: boolean;
  retryAfterSeconds?: number;
}

export const authService = {
  async register(input: RegisterInput): Promise<RegisterResult> {
    const { data } = await api.post<RegisterResponse>(
      "/auth/register",
      input
    );

    if (data.requiresVerification && data.email) {
      return {
        requiresVerification: true,
        email: data.email,
        emailSent: data.emailSent ?? true,
        retryAfterSeconds: data.retryAfterSeconds ?? 0,
      };
    }

    if (data.user) {
      return { requiresVerification: false, user: data.user };
    }

    throw new Error("Unexpected response from the server");
  },

  async login(input: LoginInput): Promise<User> {
    const { data } = await api.post<{ success: boolean; user: User }>(
      "/auth/login",
      input
    );
    return data.user;
  },

  async logout(): Promise<void> {
    await api.post<MessageResponse>("/auth/logout");
  },

  async me(): Promise<User> {
    const { data } = await api.get<{ success: boolean; user: User }>(
      "/auth/me"
    );
    return data.user;
  },

  // Confirms the email address and signs the customer in.
  async verifyEmail(input: { email: string; code: string }): Promise<User> {
    const { data } = await api.post<{ success: boolean; user: User }>(
      "/auth/verify-email",
      input
    );
    return data.user;
  },

  async resendVerification(email: string): Promise<string> {
    const { data } = await api.post<MessageResponse>(
      "/auth/resend-verification",
      { email }
    );
    return data.message;
  },

  async forgotPassword(email: string): Promise<string> {
    const { data } = await api.post<MessageResponse>(
      "/auth/forgot-password",
      { email }
    );
    return data.message;
  },

  async resetPassword(input: {
    email: string;
    code: string;
    newPassword: string;
  }): Promise<string> {
    const { data } = await api.post<MessageResponse>(
      "/auth/reset-password",
      input
    );
    return data.message;
  },
};
