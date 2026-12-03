import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Mail } from "lucide-react";
import { toast } from "sonner";

import { FormAlert } from "@/components/forms/FormAlert";
import { AuthShell } from "@/components/layout/AuthShell";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useAuth } from "@/contexts/AuthContext";
import { useCountdown } from "@/hooks/useCountdown";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { verifyCodeSchema, type VerifyCodeFormValues } from "@/schemas/auth";
import { authService } from "@/services/auth.service";
import { ApiError, getErrorMessage } from "@/utils/errors";

interface VerifyState {
  email?: string;
  emailSent?: boolean;
  retryAfterSeconds?: number;
  notice?: string;
}

function VerifyForm({ email, state }: { email: string; state: VerifyState }) {
  const { verifyEmail } = useAuth();
  const [formError, setFormError] = useState<string | null>(
    state.emailSent === false
      ? "We couldn't send the email. Please tap Resend code to try again."
      : null
  );
  const [resending, setResending] = useState(false);
  const { seconds, start } = useCountdown(
    state.retryAfterSeconds ?? (state.emailSent === false ? 0 : 60)
  );

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<VerifyCodeFormValues>({
    resolver: zodResolver(verifyCodeSchema),
    defaultValues: { code: "" },
  });

  const onSubmit = handleSubmit(async ({ code }) => {
    setFormError(null);

    try {
      // On success the guest-only route sends the customer onward.
      const user = await verifyEmail({ email, code });
      toast.success(`Email verified. Welcome, ${user.fullName}`);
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
      await authService.resendVerification(email);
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
      title="Verify your email"
      subtitle={`We sent a 6-digit code to ${email}. It expires in 10 minutes.`}
      footer={
        <p>
          Wrong address?{" "}
          <Link to="/register" className="font-medium text-accent hover:underline">
            Start again
          </Link>
        </p>
      }
    >
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        {state.notice ? (
          <p className="rounded border border-line bg-surface p-3 text-sm">
            {state.notice}
          </p>
        ) : null}
        {formError ? <FormAlert>{formError}</FormAlert> : null}

        <div className="flex gap-3 rounded border border-line bg-surface p-3 text-sm">
          <Mail className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
          <p>
            Can&rsquo;t find the email? Check your <strong>Spam</strong> or{" "}
            <strong>Junk</strong> folder. It can take a minute to arrive.
          </p>
        </div>

        <Input
          label="Verification code"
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

        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
          Verify email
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

export default function VerifyEmailPage() {
  useDocumentTitle("Verify your email");

  const location = useLocation();
  const state = (location.state ?? {}) as VerifyState;

  if (!state.email) {
    return <Navigate to="/register" replace />;
  }

  return <VerifyForm email={state.email} state={state} />;
}
