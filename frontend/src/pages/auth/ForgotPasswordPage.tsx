import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { FormAlert } from "@/components/forms/FormAlert";
import { AuthShell } from "@/components/layout/AuthShell";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import {
  forgotPasswordSchema,
  type ForgotPasswordFormValues,
} from "@/schemas/auth";
import { authService } from "@/services/auth.service";
import { getErrorMessage } from "@/utils/errors";

export default function ForgotPasswordPage() {
  useDocumentTitle("Forgot password");

  const navigate = useNavigate();
  const location = useLocation();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = handleSubmit(async ({ email }) => {
    setFormError(null);

    try {
      await authService.forgotPassword(email);

      // The reply is the same whether or not the address has an account.
      toast.success("If that address has an account, a code is on its way.");
      navigate("/reset-password", {
        state: { email, from: (location.state as { from?: string } | null)?.from },
      });
    } catch (error) {
      setFormError(getErrorMessage(error));
    }
  });

  return (
    <AuthShell
      title="Forgot your password?"
      subtitle="Enter your email address and we will send you a 6-digit code to choose a new password."
      footer={
        <p>
          Remembered it?{" "}
          <Link to="/login" className="font-medium text-accent hover:underline">
            Back to sign in
          </Link>
        </p>
      }
    >
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        {formError ? <FormAlert>{formError}</FormAlert> : null}

        <Input
          label="Email"
          type="email"
          autoComplete="email"
          inputMode="email"
          error={errors.email?.message}
          {...register("email")}
        />

        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
          Send code
        </Button>
      </form>
    </AuthShell>
  );
}
