import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Mail } from "lucide-react";
import { toast } from "sonner";

import { FormAlert } from "@/components/forms/FormAlert";
import { PasswordInput } from "@/components/forms/PasswordInput";
import { AuthShell } from "@/components/layout/AuthShell";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useCountdown } from "@/hooks/useCountdown";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import {
  resetPasswordSchema,
  type ResetPasswordFormValues,
} from "@/schemas/auth";
import { authService } from "@/services/auth.service";
import { ApiError, getErrorMessage } from "@/utils/errors";

interface ResetState {
  email?: string;
  from?: string;
}

function ResetForm({ email, from }: { email: string; from?: string }) {
  const navigate = useNavigate();
  const [formError, setFormError] = useState<string | null>(null);
  const [resending, setResending] = useState(false);
  const { seconds, start } = useCountdown(60);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { code: "", newPassword: "", confirmPassword: "" },
  });

  const onSubmit = handleSubmit(async ({ code, newPassword }) => {
    setFormError(null);

    try {
      await authService.resetPassword({ email, code, newPassword });
      toast.success("Your password has been changed.");
      navigate("/login", {
        replace: true,
        state: { from, notice: "Password changed. Sign in with your new password." },
      });
    } catch (error) {
      if (error instanceof ApiError && error.status === 400) {
        const left = error.data.attemptsLeft;

        setError("code", {
          type: "server",
          message:
            typeof left === "number"
              ? `${error.message} ${left} ${left === 1 ? "try" : "tries"} left.`
              : error.message,
        });
        return;
      }

      setFormError(getErrorMessage(error));
    }
  });

  const resend = async () => {
    setResending(true);
    setFormError(null);

    try {
      await authService.forgotPassword(email);
      start(60);
      toast.success("A new code is on its way. Check your inbox and spam folder.");
    } catch (error) {
      setFormError(getErrorMessage(error));
    } finally {
      setResending(false);
    }
  };

  return (
    <AuthShell
      title="Choose a new password"
      subtitle={`If ${email} has an account, we sent it a 6-digit code. It expires in 10 minutes.`}
      footer={
        <p>
          <Link to="/login" className="font-medium text-accent hover:underline">
            Back to sign in
          </Link>
        </p>
      }
    >
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        {formError ? <FormAlert>{formError}</FormAlert> : null}

        <div className="flex gap-3 rounded border border-line bg-surface p-3 text-sm">
          <Mail className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
          <p>
            Can&rsquo;t find the email? Check your <strong>Spam</strong> or{" "}
            <strong>Junk</strong> folder.
          </p>
        </div>

        <Input
          label="Code from the email"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          placeholder="000000"
          className="text-center text-2xl font-semibold tracking-[0.4em]"
          error={errors.code?.message}
          {...register("code", {
            onChange: (event) => {
              event.target.value = event.target.value
                .replace(/\D/g, "")
                .slice(0, 6);
            },
          })}
        />

        <PasswordInput
          label="New password"
          autoComplete="new-password"
          hint="At least 8 characters"
          error={errors.newPassword?.message}
          {...register("newPassword")}
        />

        <PasswordInput
          label="Confirm new password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />

        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
          Change password
        </Button>

        <Button
          variant="secondary"
          className="w-full"
          disabled={seconds > 0 || isSubmitting}
          loading={resending}
          onClick={() => void resend()}
        >
          {seconds > 0 ? `Resend code in ${seconds}s` : "Resend code"}
        </Button>
      </form>
    </AuthShell>
  );
}

export default function ResetPasswordPage() {
  useDocumentTitle("Reset password");

  const location = useLocation();
  const state = (location.state ?? {}) as ResetState;

  if (!state.email) {
    return <Navigate to="/forgot-password" replace />;
  }

  return <ResetForm email={state.email} from={state.from} />;
}
