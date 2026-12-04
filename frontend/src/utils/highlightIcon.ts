import {
  Banknote,
  BadgeCheck,
  Clock,
  PackageCheck,
  ShieldCheck,
  Truck,
  type LucideIcon,
} from "lucide-react";

// Picks an icon for a highlight line from its wording.
const KEYWORDS: Array<[RegExp, LucideIcon]> = [
  [/original|authentic|genuine/i, ShieldCheck],
  [/cash|pay/i, Banknote],
  [/deliver|shipping/i, Truck],
  [/24|open|hour/i, Clock],
  [/track|order/i, PackageCheck],
];

export const highlightIcon = (text: string): LucideIcon => {
  const match = KEYWORDS.find(([pattern]) => pattern.test(text));
  return match ? match[1] : BadgeCheck;
};
