import { Loader2 } from "lucide-react";

import { cn } from "@/utils/cn";

export function Spinner({ className }: { className?: string }) {
  return (
    <Loader2
      className={cn("h-5 w-5 animate-spin text-muted", className)}
      aria-hidden="true"
    />
  );
}

// Brand wordmark with a sliding bar. Used wherever a whole page is waiting.
export function BrandLoader({
  label = "Loading",
  fullScreen = false,
}: {
  label?: string;
  fullScreen?: boolean;
}) {
  return (
    <div
      role="status"
      className={cn(
        "flex flex-col items-center justify-center gap-4",
        fullScreen ? "min-h-screen" : "min-h-[50vh]"
      )}
    >
      <p className="loader-mark text-[1.75rem] font-bold tracking-tight">
        Dream<span className="text-accent">Shop</span>
      </p>
      <div className="loader-bar h-[3px] w-28 overflow-hidden rounded bg-ink/10">
        <i className="block h-full w-2/5 rounded bg-accent" />
      </div>
      <span className="sr-only">{label}…</span>
    </div>
  );
}

export function PageSpinner({ label = "Loading" }: { label?: string }) {
  return <BrandLoader label={label} />;
}
