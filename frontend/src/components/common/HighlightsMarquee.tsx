// A slow, continuously scrolling strip of short store highlights. It
// pauses on hover or keyboard focus, and is a static wrapped list for
// visitors who prefer reduced motion (see styles/index.css).
export function HighlightsMarquee({ items }: { items: string[] }) {
  if (items.length === 0) {
    return null;
  }

  const renderItems = (hidden: boolean) => (
    <ul
      className="marquee-group flex shrink-0 items-center"
      aria-hidden={hidden || undefined}
    >
      {items.map((item) => (
        <li
          key={item}
          className="flex shrink-0 items-center whitespace-nowrap px-5 text-sm text-paper/80"
        >
          <span
            aria-hidden="true"
            className="mr-5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
          />
          {item}
        </li>
      ))}
    </ul>
  );

  return (
    <div
      className="marquee relative border-t border-paper/10"
      role="region"
      aria-label="Store highlights"
    >
      <div className="marquee-track flex w-max py-3">
        {renderItems(false)}
        {/* Second copy makes the loop seamless; hidden from assistive tech */}
        <div className="marquee-copy hidden">{renderItems(true)}</div>
      </div>
    </div>
  );
}
