import type { LucideIcon } from "lucide-react";

export interface Highlight {
  text: string;
  icon: LucideIcon;
}

// A strip of short store highlights in a solid brand colour, set apart
// from the dark hero above it. The line scrolls slowly, pauses on hover
// or keyboard focus, and is a static wrapped list for visitors who
// prefer reduced motion (see styles/index.css).
export function HighlightsMarquee({ items }: { items: Highlight[] }) {
  if (items.length === 0) {
    return null;
  }

  const renderItems = (hidden: boolean) => (
    <ul
      className="marquee-group flex shrink-0 items-center"
      aria-hidden={hidden || undefined}
    >
      {items.map(({ text, icon: Icon }) => (
        <li
          key={text}
          className="flex shrink-0 items-center gap-3 whitespace-nowrap border-r border-paper/25 px-7 py-1"
        >
          <span
            aria-hidden="true"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-paper/15"
          >
            <Icon className="h-4 w-4" />
          </span>
          <span className="text-[0.8125rem] font-semibold uppercase tracking-[0.08em]">
            {text}
          </span>
        </li>
      ))}
    </ul>
  );

  return (
    <section
      aria-label="Store highlights"
      className="marquee relative bg-accent text-paper"
    >
      <div className="marquee-track flex w-max py-3.5">
        {renderItems(false)}
        {/* Second copy makes the loop seamless; hidden from assistive tech */}
        <div className="marquee-copy hidden">{renderItems(true)}</div>
      </div>

      {/* Soft fade at both ends while scrolling */}
      <div
        aria-hidden="true"
        className="marquee-fade pointer-events-none absolute inset-y-0 left-0 hidden w-16 bg-gradient-to-r from-accent to-transparent"
      />
      <div
        aria-hidden="true"
        className="marquee-fade pointer-events-none absolute inset-y-0 right-0 hidden w-16 bg-gradient-to-l from-accent to-transparent"
      />
    </section>
  );
}
