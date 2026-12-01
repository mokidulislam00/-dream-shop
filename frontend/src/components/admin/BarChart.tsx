import { useState } from "react";

import {
  formatAxisValue,
  niceScale,
  type SalesBar,
} from "@/utils/salesSeries";
import { cn } from "@/utils/cn";
import { formatPrice } from "@/utils/format";

// Sales bar chart with a labelled money axis, gridlines and a detail
// line. Hover, tap or focus a bar to read its figures. Built from plain
// elements, so it scales with the screen and needs no chart library.
export function BarChart({
  bars,
  caption,
}: {
  bars: SalesBar[];
  caption: string;
}) {
  const total = bars.reduce((sum, bar) => sum + bar.value, 0);
  const totalOrders = bars.reduce((sum, bar) => sum + bar.orders, 0);

  // Start on the latest period that had sales.
  const latestWithSales = bars.reduce(
    (found, bar, index) => (bar.orders > 0 ? index : found),
    -1
  );
  const [selected, setSelected] = useState<number | null>(null);
  const activeIndex = selected ?? (latestWithSales >= 0 ? latestWithSales : bars.length - 1);
  const active = bars[activeIndex];

  if (total === 0) {
    return (
      <div className="py-10 text-center">
        <p className="font-medium">No paid sales in this period yet</p>
        <p className="mx-auto mt-1 max-w-md text-sm text-muted">
          Only paid orders are counted. A cash-on-delivery order counts as paid
          once you open it after delivery and choose &ldquo;Confirm cash
          received&rdquo;.
        </p>
      </div>
    );
  }

  const scale = niceScale(Math.max(...bars.map((bar) => bar.value)));
  const gap = bars.length > 8 ? "gap-1 sm:gap-2" : "gap-2 sm:gap-4";

  return (
    <figure>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <div aria-live="polite">
          <p className="text-sm text-muted">{active?.longLabel}</p>
          <p className="text-2xl font-bold tabular-nums">
            {formatPrice(active?.value ?? 0)}
            <span className="ml-2 text-sm font-medium text-muted">
              from {active?.orders ?? 0}{" "}
              {active?.orders === 1 ? "order" : "orders"}
            </span>
          </p>
        </div>
        <p className="text-sm text-muted">
          Total{" "}
          <span className="font-semibold text-ink tabular-nums">
            {formatPrice(total)}
          </span>{" "}
          from {totalOrders} {totalOrders === 1 ? "order" : "orders"}
        </p>
      </div>

      <div className="flex gap-2" role="group" aria-label={caption}>
        {/* Money axis */}
        <div
          className="relative h-56 w-12 shrink-0 text-xs text-muted tabular-nums"
          aria-hidden="true"
        >
          {scale.ticks.map((tick) => (
            <span
              key={tick}
              className="absolute right-0 translate-y-1/2"
              style={{ bottom: `${(tick / scale.max) * 100}%` }}
            >
              {formatAxisValue(tick)}
            </span>
          ))}
        </div>

        {/* Plot area */}
        <div className="relative h-56 min-w-0 flex-1">
          {scale.ticks.map((tick) => (
            <div
              key={tick}
              aria-hidden="true"
              className={cn(
                "absolute inset-x-0 border-t",
                tick === 0 ? "border-ink/30" : "border-line"
              )}
              style={{ bottom: `${(tick / scale.max) * 100}%` }}
            />
          ))}

          <div className={cn("absolute inset-0 flex items-end px-1", gap)}>
            {bars.map((bar, index) => {
              const height = (bar.value / scale.max) * 100;
              const isActive = index === activeIndex;

              return (
                <button
                  key={bar.key}
                  type="button"
                  onMouseEnter={() => setSelected(index)}
                  onFocus={() => setSelected(index)}
                  onClick={() => setSelected(index)}
                  aria-pressed={isActive}
                  aria-label={`${bar.longLabel}: ${formatPrice(bar.value)} from ${bar.orders} ${
                    bar.orders === 1 ? "order" : "orders"
                  }`}
                  className="group relative flex h-full min-w-0 flex-1 items-end rounded-t focus-visible:outline-offset-1"
                >
                  <span
                    className={cn(
                      "block w-full rounded-t transition-[height,background-color] duration-300",
                      bar.value === 0
                        ? "bg-ink/15"
                        : isActive
                          ? "bg-accent"
                          : "bg-accent/55 group-hover:bg-accent/80"
                    )}
                    style={{
                      height: bar.value === 0 ? 2 : `max(${height}%, 4px)`,
                    }}
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Period labels, aligned with the bars */}
      <div className="mt-2 flex gap-2" aria-hidden="true">
        <div className="w-12 shrink-0" />
        <div className={cn("flex min-w-0 flex-1 px-1", gap)}>
          {bars.map((bar, index) => (
            <span
              key={bar.key}
              className={cn(
                "min-w-0 flex-1 truncate text-center text-[11px] text-muted sm:text-xs",
                // 12 monthly labels are too tight on phones: show every other
                bars.length > 8 && index % 2 === 1 && "max-sm:invisible",
                index === activeIndex && "font-semibold text-ink"
              )}
            >
              {bar.label}
            </span>
          ))}
        </div>
      </div>

      <figcaption className="mt-4 text-xs text-muted">
        {caption}. Only paid orders are counted, grouped by the date the order
        was placed (Bangladesh time).
      </figcaption>
    </figure>
  );
}
