import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { AccountCard } from "@/components/account/AccountCard";
import { FormAlert } from "@/components/forms/FormAlert";
import { PasswordInput } from "@/components/forms/PasswordInput";
import { Button } from "@/components/ui/Button";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import {
  passwordSchema,
  type PasswordFormValues,
} from "@/schemas/account";
import { userService } from "@/services/user.service";
import { ApiError, getErrorMessage } from "@/utils/errors";
import { applyFieldErrors } from "@/utils/forms";

function PasswordForm() {
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);

    try {
      await userService.changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      reset();
      toast.success("Your password has been changed");
    } catch (error) {
      if (error instanceof ApiError && /current password/i.test(error.message)) {
        setError("currentPassword", {
          type: "server",
          message: "Your current password is incorrect",
        });
        return;
      }

      if (
        applyFieldErrors(error, setError, ["currentPassword", "newPassword"])
      ) {
        return;
      }

      setFormError(getErrorMessage(error));
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      {formError ? <FormAlert>{formError}</FormAlert> : null}

      <PasswordInput
        label="Current password"
        autoComplete="current-password"
        error={errors.currentPassword?.message}
        {...register("currentPassword")}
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

      <Button type="submit" loading={isSubmitting}>
        Change password
      </Button>
      <p className="text-sm text-muted">
        Changing your password signs you out on your other devices.
      </p>
    </form>
  );
}

// Password and sign-in security.
export default function AccountSecurityPage() {
  useDocumentTitle("Password & security");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-page">Password &amp; security</h1>
        <p className="mt-1 text-sm text-muted">
          Keep your account safe with a strong password.
        </p>
      </div>

      <AccountCard
        id="password-heading"
        title="Change password"
        description="Use at least 8 characters. You will be signed out on your other devices."
      >
        <div className="max-w-md">
          <PasswordForm />
        </div>
      </AccountCard>
    </div>
  );
}
