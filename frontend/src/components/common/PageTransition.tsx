import type { ReactNode } from "react";
import { useLocation } from "react-router-dom";

// Re-keyed on the path so every page change plays the entrance
// animation. Query-string changes (filters, paging) do not replay it.
export function PageTransition({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();

  return (
    <div key={pathname} className="page-enter">
      {children}
    </div>
  );
}
