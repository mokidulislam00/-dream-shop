import { Link } from "react-router-dom";
import {
  Banknote,
  Clock,
  MapPin,
  PackageCheck,
  ShieldCheck,
  Truck,
} from "lucide-react";

import { Container } from "@/components/layout/Container";
import { buttonStyles } from "@/components/ui/Button";
import { DELIVERY_AREA, DELIVERY_CHARGE } from "@/constants/shipping";
import { siteConfig } from "@/constants/site";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { formatPrice } from "@/utils/format";

// What customers can rely on. Each line describes how the shop and the
// backend actually work today.
const PROMISES = [
  {
    icon: ShieldCheck,
    title: "100% original and authentic",
    text: "Every product we sell is original. We do not sell copies or fakes.",
  },
  {
    icon: Banknote,
    title: "Cash on Delivery",
    text: "Pay in cash when your order reaches you. No online payment is needed up front.",
  },
  {
    icon: Truck,
    title: `Delivery ${DELIVERY_AREA}`,
    text: `A flat ${formatPrice(DELIVERY_CHARGE)} per order, wherever you live in Bangladesh.`,
  },
  {
    icon: PackageCheck,
    title: "Track every order",
    text: "Follow each status update from your account, from confirmation to delivery.",
  },
  {
    icon: Clock,
    title: "Open 24 hours",
    text: "Browse and place an order at any time of the day or night.",
  },
] as const;

const STEPS = [
  {
    title: "Browse and choose",
    text: "Search the catalogue or filter by category, brand and price.",
  },
  {
    title: "Add to your cart",
    text: "Create an account or sign in to keep a cart and a wishlist.",
  },
  {
    title: "Enter your delivery address",
    text: "Checkout asks for your name, phone number and address.",
  },
  {
    title: "Pay on delivery",
    text: `Payment is by cash when your order arrives. Delivery is ${formatPrice(DELIVERY_CHARGE)} per order, ${DELIVERY_AREA}.`,
  },
  {
    title: "Follow your order",
    text: "Each status change appears in My orders. Orders can be cancelled while they are pending or confirmed and not yet paid.",
  },
];

export default function AboutPage() {
  useDocumentTitle("About");

  return (
    <Container narrow className="py-10 sm:py-14">
      <h1 className="text-page">About {siteConfig.name}</h1>

      <p className="mt-5 text-lg text-ink/90">
        {siteConfig.about ||
          `${siteConfig.name} is an online store for ${siteConfig.tagline.toLowerCase()}, based in ${siteConfig.location}. We sell 100% original, authentic products and deliver them ${DELIVERY_AREA}.`}
      </p>

      {siteConfig.location ? (
        <p className="mt-4 inline-flex items-center gap-2 text-sm font-medium">
          <MapPin className="h-4 w-4 text-accent" aria-hidden="true" />
          {siteConfig.location}
        </p>
      ) : null}

      <h2 className="mt-12 text-section">Why shop with us</h2>
      <ul className="mt-6 grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2">
        {PROMISES.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex gap-3">
            <Icon
              className="mt-0.5 h-5 w-5 shrink-0 text-accent"
              aria-hidden="true"
            />
            <div>
              <h3 className="font-sans text-base font-semibold tracking-normal">
                {title}
              </h3>
              <p className="mt-1 text-sm text-muted">{text}</p>
            </div>
          </li>
        ))}
      </ul>

      <h2 className="mt-12 text-section">How ordering works</h2>
      <ol className="mt-6 space-y-6">
        {STEPS.map((step, index) => (
          <li key={step.title} className="flex gap-4">
            <span
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink text-sm font-medium text-paper"
              aria-hidden="true"
            >
              {index + 1}
            </span>
            <div>
              <h3 className="font-sans text-base font-semibold tracking-normal">
                {step.title}
              </h3>
              <p className="mt-1 text-muted">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-12 flex flex-wrap gap-3">
        <Link to="/products" className={buttonStyles("primary", "lg")}>
          Start shopping
        </Link>
        <Link to="/contact" className={buttonStyles("secondary", "lg")}>
          Contact us
        </Link>
      </div>
    </Container>
  );
}
