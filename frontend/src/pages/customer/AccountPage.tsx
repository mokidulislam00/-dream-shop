import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ClipboardList, Heart, ShoppingBag } from "lucide-react";
import { toast } from "sonner";

import { AccountCard } from "@/components/account/AccountCard";
import { AvatarUploader } from "@/components/account/AvatarUploader";
import { FormAlert } from "@/components/forms/FormAlert";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useAuth } from "@/contexts/AuthContext";
import { useCart } from "@/hooks/useCart";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useMyOrders } from "@/hooks/useOrders";
import { useWishlist } from "@/hooks/useWishlist";
import { profileSchema, type ProfileFormValues } from "@/schemas/account";
import { userService } from "@/services/user.service";
import { ApiError, getErrorMessage } from "@/utils/errors";
import { applyFieldErrors } from "@/utils/forms";

function ProfileForm() {
  const { user, setUser } = useAuth();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      fullName: user?.fullName ?? "",
      email: user?.email ?? "",
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    if (!user) {
      return;
    }

    setFormError(null);

    // The backend accepts only the fields that changed.
    const changes: { fullName?: string; email?: string } = {};

    if (values.fullName !== user.fullName) {
      changes.fullName = values.fullName;
    }

    if (values.email.toLowerCase() !== user.email.toLowerCase()) {
      changes.email = values.email;
    }

    if (Object.keys(changes).length === 0) {
      return;
    }

    try {
      const updated = await userService.updateProfile(changes);
      setUser(updated);
      reset({ fullName: updated.fullName, email: updated.email });
      toast.success("Your profile has been updated");
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        setError("email", {
          type: "server",
          message: "Another account already uses this email",
        });
        return;
      }

      if (applyFieldErrors(error, setError, ["fullName", "email"])) {
        return;
      }

      setFormError(getErrorMessage(error));
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="grid grid-cols-1 gap-5 sm:grid-cols-2">
      {formError ? (
        <div className="sm:col-span-2">
          <FormAlert>{formError}</FormAlert>
        </div>
      ) : null}

      <Input
        label="Full name"
        autoComplete="name"
        error={errors.fullName?.message}
        {...register("fullName")}
      />
      <Input
        label="Email"
        type="email"
        autoComplete="email"
        inputMode="email"
        error={errors.email?.message}
        {...register("email")}
      />

      <div className="sm:col-span-2">
        <Button type="submit" loading={isSubmitting} disabled={!isDirty}>
          Save changes
        </Button>
      </div>
    </form>
  );
}

function Stat({
  to,
  icon: Icon,
  label,
  value,
}: {
  to: string;
  icon: typeof Heart;
  label: string;
  value: string;
}) {
  return (
    <Link
      to={to}
      className="flex min-w-0 items-center gap-3 rounded border border-line bg-surface p-4 hover:border-ink/40"
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent-deep">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-xl font-bold leading-tight tabular-nums">{value}</p>
        <p className="truncate text-sm text-muted">{label}</p>
      </div>
    </Link>
  );
}

// Profile: overview, photo and personal details.
export default function AccountPage() {
  useDocumentTitle("My account");

  const { user } = useAuth();
  const orders = useMyOrders({ page: 1, limit: 1 });
  const wishlist = useWishlist();
  const cart = useCart();

  if (!user) {
    return null;
  }

  const count = (value: number | undefined): string =>
    value === undefined ? "–" : String(value);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-page">My account</h1>
        <p className="mt-1 text-sm text-muted">
          Manage your photo and personal details.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Stat
          to="/orders"
          icon={ClipboardList}
          label="Orders"
          value={count(orders.data?.pagination.totalOrders)}
        />
        <Stat
          to="/wishlist"
          icon={Heart}
          label="Wishlist"
          value={count(wishlist.data?.products.length)}
        />
        <Stat
          to="/cart"
          icon={ShoppingBag}
          label="Items in cart"
          value={count(cart.data?.summary?.totalItems)}
        />
      </div>

      <AccountCard
        id="photo-heading"
        title="Profile photo"
        description="Shown in the menu and on your account."
      >
        <AvatarUploader />
      </AccountCard>

      <AccountCard
        id="info-heading"
        title="Personal information"
        description="Your name and the email address you sign in with."
      >
        <ProfileForm />
      </AccountCard>
    </div>
  );
}
