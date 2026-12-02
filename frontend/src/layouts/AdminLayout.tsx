import { Link, NavLink, Outlet, ScrollRestoration } from "react-router-dom";
import {
  ClipboardList,
  Layers,
  LayoutDashboard,
  Package,
  Store,
  Users,
} from "lucide-react";

import { PageTransition } from "@/components/common/PageTransition";
import { RouteProgress } from "@/components/common/RouteProgress";
import { buttonStyles } from "@/components/ui/Button";
import { cn } from "@/utils/cn";

const ADMIN_LINKS = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/products", label: "Products", icon: Package, end: false },
  { to: "/admin/categories", label: "Categories", icon: Layers, end: false },
  { to: "/admin/orders", label: "Orders", icon: ClipboardList, end: false },
  { to: "/admin/users", label: "Users", icon: Users, end: false },
];

// The way back to the shop: a real button on every screen size.
function StoreButton({ className }: { className?: string }) {
  return (
    <Link to="/" className={buttonStyles("secondary", "sm", className)}>
      <Store className="h-4 w-4" aria-hidden="true" />
      Go to store
    </Link>
  );
}

export default function AdminLayout() {
  return (
    // min-w-0 and overflow-x-clip on the content column keep wide content
    // from ever making the whole page scroll sideways.
    <div className="min-h-screen lg:flex">
      <RouteProgress />

      <aside className="sticky top-0 z-30 border-b border-line bg-surface lg:flex lg:h-screen lg:w-60 lg:shrink-0 lg:flex-col lg:overflow-y-auto lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between gap-3 px-4 py-3 lg:flex-col lg:items-stretch lg:gap-4 lg:px-5 lg:py-5">
          <Link
            to="/admin"
            className="min-w-0 truncate text-xl font-bold tracking-tight"
          >
            Dream<span className="text-accent">Shop</span>
            <span className="ml-2 text-xs font-medium uppercase tracking-wider text-muted">
              Admin
            </span>
          </Link>
          {/* On phones the button stays here; on large screens it moves to the
              bottom of the sidebar. */}
          <StoreButton className="shrink-0 lg:hidden" />
        </div>

        {/* On phones this row scrolls sideways by itself; the page does not. */}
        <nav
          aria-label="Admin"
          className="flex gap-1 overflow-x-auto px-2 pb-2 [-ms-overflow-style:none] [scrollbar-width:none] lg:flex-col lg:overflow-visible lg:px-3 lg:pb-0 [&::-webkit-scrollbar]:hidden"
        >
          {ADMIN_LINKS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  "flex h-11 shrink-0 items-center gap-2.5 rounded px-3 text-sm font-medium",
                  isActive ? "bg-ink text-paper" : "text-ink hover:bg-ink/5"
                )
              }
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto hidden border-t border-line p-3 lg:block">
          <StoreButton className="w-full" />
        </div>
      </aside>

      <main
        id="main"
        className="min-w-0 flex-1 overflow-x-clip p-4 sm:p-6 lg:p-8"
      >
        <PageTransition>
          <Outlet />
        </PageTransition>
      </main>
      <ScrollRestoration />
    </div>
  );
}
