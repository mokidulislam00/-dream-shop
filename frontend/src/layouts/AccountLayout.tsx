import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  ChevronRight,
  ClipboardList,
  Heart,
  LogOut,
  ShieldCheck,
  User as UserIcon,
} from "lucide-react";
import { toast } from "sonner";

import { UserAvatar } from "@/components/common/UserAvatar";
import { Container } from "@/components/layout/Container";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/utils/cn";
import { formatDate } from "@/utils/format";
import { getErrorMessage } from "@/utils/errors";

const LINKS = [
  { to: "/account", label: "Profile", icon: UserIcon, end: true },
  { to: "/account/security", label: "Password & security", icon: ShieldCheck, end: false },
  { to: "/orders", label: "My orders", icon: ClipboardList, end: false },
  { to: "/wishlist", label: "Wishlist", icon: Heart, end: false },
];

// Pill on phones and tablets, menu row on large screens.
const itemBase =
  "flex h-10 shrink-0 items-center gap-2.5 whitespace-nowrap rounded-full border px-4 text-sm font-medium transition-colors " +
  "lg:h-11 lg:w-full lg:rounded lg:border-transparent lg:px-3";

export default function AccountLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) {
    return null;
  }

  const handleSignOut = async () => {
    try {
      await logout();
      toast.success("You have been signed out");
      navigate("/", { replace: true });
    } catch (error) {
      toast.error(getErrorMessage(error, "We couldn't sign you out. Please try again."));
    }
  };

  return (
    <Container className="py-8 sm:py-10">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-sm text-muted">
        <Link to="/" className="hover:text-ink">
          Home
        </Link>
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
        <span className="text-ink" aria-current="page">
          My account
        </span>
      </nav>

      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-[17rem_1fr] lg:gap-10">
        <aside className="min-w-0 space-y-3 lg:sticky lg:top-20 lg:space-y-0 lg:self-start lg:rounded lg:border lg:border-line lg:bg-surface">
          <div className="flex items-center gap-4 rounded border border-line bg-surface p-4 lg:rounded-none lg:border-0 lg:border-b lg:p-5">
            <UserAvatar user={user} size={56} />
            <div className="min-w-0">
              <p className="truncate font-semibold">{user.fullName}</p>
              <p className="truncate text-sm text-muted">{user.email}</p>
              {user.createdAt ? (
                <p className="mt-0.5 text-xs text-muted">
                  Member since {formatDate(user.createdAt)}
                </p>
              ) : null}
            </div>
          </div>

          <nav
            aria-label="Account"
            className="flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] lg:flex-col lg:gap-1 lg:overflow-visible lg:p-3 [&::-webkit-scrollbar]:hidden"
          >
            {LINKS.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  cn(
                    itemBase,
                    isActive
                      ? "border-ink bg-ink text-paper lg:bg-accent-soft lg:text-accent-deep"
                      : "border-line bg-surface hover:border-ink/40 lg:bg-transparent lg:hover:bg-ink/5"
                  )
                }
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {label}
              </NavLink>
            ))}

            <button
              type="button"
              onClick={() => void handleSignOut()}
              className={cn(
                itemBase,
                "border-line bg-surface text-danger hover:border-danger/40 lg:mt-1 lg:border-t lg:border-t-line lg:bg-transparent lg:hover:bg-danger-soft"
              )}
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Sign out
            </button>
          </nav>
        </aside>

        <div className="min-w-0">
          <Outlet />
        </div>
      </div>
    </Container>
  );
}
