// Builds a complete, evenly spaced sales timeline from the backend's
// sparse report. The backend returns only the periods that had paid
// sales, so empty days, weeks and months are filled in here with zero.
//
// Keys match the backend's grouping, in Bangladesh time (UTC+6):
//   daily   "YYYY-MM-DD"        last 7 days
//   weekly  "YYYY-Www" (ISO)    last 8 weeks
//   monthly "YYYY-MM"           last 12 months

export type SalesPeriod = "daily" | "weekly" | "monthly";

export interface SalesBar {
  key: string;
  // Short axis label
  label: string;
  // Fuller label for the detail line
  longLabel: string;
  value: number;
  orders: number;
}

interface RawPoint {
  key: string;
  totalRevenue: number;
  totalOrders: number;
}

const DAY_MS = 24 * 60 * 60 * 1000;
const BANGLADESH_OFFSET_MS = 6 * 60 * 60 * 1000;

const pad = (value: number): string => String(value).padStart(2, "0");

// A Date whose UTC fields read as the current Bangladesh date and time.
const bangladeshNow = (): Date =>
  new Date(Date.now() + BANGLADESH_OFFSET_MS);

const dayKey = (date: Date): string =>
  `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(
    date.getUTCDate()
  )}`;

const monthKey = (date: Date): string =>
  `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}`;

// ISO 8601 week key, the same as MongoDB's "%G-W%V".
const isoWeekKey = (date: Date): string => {
  const target = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())
  );
  const weekday = target.getUTCDay() || 7;

  // The Thursday of this week decides the ISO year.
  target.setUTCDate(target.getUTCDate() + 4 - weekday);

  const yearStart = Date.UTC(target.getUTCFullYear(), 0, 1);
  const week = Math.ceil(((target.getTime() - yearStart) / DAY_MS + 1) / 7);

  return `${target.getUTCFullYear()}-W${pad(week)}`;
};

const mondayOfIsoWeek = (isoYear: number, week: number): Date => {
  const january4 = new Date(Date.UTC(isoYear, 0, 4));
  const weekday = january4.getUTCDay() || 7;
  const firstMonday = january4.getTime() - (weekday - 1) * DAY_MS;

  return new Date(firstMonday + (week - 1) * 7 * DAY_MS);
};

const format = (date: Date, options: Intl.DateTimeFormatOptions): string =>
  date.toLocaleDateString("en-GB", { ...options, timeZone: "UTC" });

const describe = (
  period: SalesPeriod,
  key: string
): { label: string; longLabel: string } => {
  if (period === "daily") {
    const date = new Date(`${key}T00:00:00Z`);

    return {
      label: format(date, { weekday: "short", day: "numeric" }),
      longLabel: format(date, {
        weekday: "long",
        day: "numeric",
        month: "long",
      }),
    };
  }

  if (period === "weekly") {
    const [year, week] = key.split("-W").map(Number);
    const monday = mondayOfIsoWeek(year, week);
    const sunday = new Date(monday.getTime() + 6 * DAY_MS);

    return {
      label: format(monday, { day: "numeric", month: "short" }),
      longLabel: `Week of ${format(monday, {
        day: "numeric",
        month: "short",
      })} to ${format(sunday, { day: "numeric", month: "short" })}`,
    };
  }

  const date = new Date(`${key}-01T00:00:00Z`);

  return {
    label: format(date, { month: "short" }),
    longLabel: format(date, { month: "long", year: "numeric" }),
  };
};

const expectedKeys = (period: SalesPeriod): string[] => {
  const now = bangladeshNow();
  const keys: string[] = [];

  if (period === "daily") {
    for (let i = 6; i >= 0; i -= 1) {
      keys.push(dayKey(new Date(now.getTime() - i * DAY_MS)));
    }
  } else if (period === "weekly") {
    for (let i = 7; i >= 0; i -= 1) {
      keys.push(isoWeekKey(new Date(now.getTime() - i * 7 * DAY_MS)));
    }
  } else {
    for (let i = 11; i >= 0; i -= 1) {
      keys.push(
        monthKey(
          new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1))
        )
      );
    }
  }

  return keys;
};

export const buildSalesSeries = (
  period: SalesPeriod,
  raw: RawPoint[]
): SalesBar[] => {
  const byKey = new Map(raw.map((point) => [point.key, point]));

  // Include any period the backend returned that falls outside the
  // expected window, so the totals always match the report.
  const keys = [...new Set([...expectedKeys(period), ...byKey.keys()])].sort();

  return keys.map((key) => {
    const point = byKey.get(key);

    return {
      key,
      ...describe(period, key),
      value: point?.totalRevenue ?? 0,
      orders: point?.totalOrders ?? 0,
    };
  });
};

// A rounded-up axis maximum with evenly spaced ticks.
export const niceScale = (
  max: number,
  steps = 4
): { max: number; ticks: number[] } => {
  if (max <= 0) {
    return { max: 1, ticks: [0] };
  }

  const raw = max / steps;
  const magnitude = 10 ** Math.floor(Math.log10(raw));
  const normalised = raw / magnitude;
  const nice =
    normalised <= 1 ? 1 : normalised <= 2 ? 2 : normalised <= 2.5 ? 2.5 : normalised <= 5 ? 5 : 10;
  const step = nice * magnitude;

  return {
    max: step * steps,
    ticks: Array.from({ length: steps + 1 }, (_, index) => step * index),
  };
};

const compact = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});

export const formatAxisValue = (value: number): string =>
  value === 0 ? "৳0" : `৳${compact.format(value)}`;
