import { Link } from "react-router-dom";
import { Banknote, PackageCheck, ShieldCheck, Store, Truck } from "lucide-react";

import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { GadgetScene } from "@/components/common/GadgetScene";
import {
  HighlightsMarquee,
  type Highlight,
} from "@/components/common/HighlightsMarquee";
import { SectionHeading } from "@/components/common/SectionHeading";
import { Container } from "@/components/layout/Container";
import { CategoryTile } from "@/components/products/CategoryTile";
import {
  ProductGrid,
  ProductGridSkeleton,
} from "@/components/products/ProductGrid";
import { buttonStyles } from "@/components/ui/Button";
import { DELIVERY_AREA, DELIVERY_CHARGE } from "@/constants/shipping";
import { siteConfig } from "@/constants/site";
import { Skeleton } from "@/components/ui/Skeleton";
import { useCategories, useProducts } from "@/hooks/useCatalog";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { groupCategories } from "@/utils/category";
import { highlightIcon } from "@/utils/highlightIcon";
import { formatPrice } from "@/utils/format";

const FEATURED_PARAMS = { featured: true, limit: 8 } as const;
const LATEST_PARAMS = { sort: "newest", limit: 8 } as const;

// These reflect how the backend actually works (COD only, no delivery
// charge, order tracking in the account).
const BENEFITS = [
  {
    icon: ShieldCheck,
    title: "100% original products",
    text: "Authentic gadgets and accessories only.",
  },
  {
    icon: Banknote,
    title: "Cash on Delivery",
    text: "Pay when your order arrives.",
  },
  {
    icon: Truck,
    title: `Delivery ${DELIVERY_AREA}`,
    text: `${formatPrice(DELIVERY_CHARGE)} per order, wherever you live.`,
  },
  {
    icon: PackageCheck,
    title: "Track your order",
    text: "Follow each status update in My orders.",
  },
] as const;

// Facts that come from how the store works, plus any extra lines from
// the site settings.
const HIGHLIGHTS: Highlight[] = [
  "Cash on Delivery on every order",
  `Delivery ${DELIVERY_AREA}: ${formatPrice(DELIVERY_CHARGE)} per order`,
  ...siteConfig.highlights,
].map((text) => ({ text, icon: highlightIcon(text) }));

export default function HomePage() {
  useDocumentTitle(undefined);

  const featured = useProducts(FEATURED_PARAMS);
  const latest = useProducts(LATEST_PARAMS);
  const categories = useCategories();

  const featuredProducts = featured.data?.products ?? [];
  const latestProducts = latest.data?.products ?? [];
  const roots = categories.data
    ? groupCategories(categories.data.categories).roots.slice(0, 6)
    : [];

  const productsLoaded = !featured.isPending && !latest.isPending;
  const catalogEmpty =
    productsLoaded &&
    !featured.isError &&
    !latest.isError &&
    featuredProducts.length === 0 &&
    latestProducts.length === 0;

  return (
    <>
      <section className="relative overflow-hidden bg-ink text-paper">
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(rgb(var(--paper) / 0.09) 1px, transparent 1px)",
            backgroundSize: "26px 26px",
          }}
        />
        <Container className="relative grid grid-cols-1 items-center gap-8 py-12 sm:py-16 lg:grid-cols-[1fr_1.05fr] lg:py-20">
          <div>
            <p className="rise text-sm font-medium uppercase tracking-[0.18em] text-accent">
              {siteConfig.tagline}
            </p>
            <h1 className="rise rise-2 mt-3 text-hero">
              {siteConfig.name}
            </h1>
            <p className="rise rise-3 mt-5 max-w-md text-lg text-paper/75">
              Gadgets and accessories delivered to your door. Pay in cash when
              your order arrives.
            </p>
            <div className="rise rise-3 mt-8 flex flex-wrap gap-3">
              <Link to="/products" className={buttonStyles("accent", "lg")}>
                Shop all products
              </Link>
              <Link to="/categories" className={buttonStyles("light", "lg")}>
                Browse categories
              </Link>
            </div>
          </div>

          <GadgetScene className="mx-auto w-full max-w-md lg:max-w-none" />
        </Container>
      </section>

      <HighlightsMarquee items={HIGHLIGHTS} />

      <section aria-label="Shopping benefits" className="border-b border-line">
        <Container>
          <ul className="grid grid-cols-1 divide-y divide-line sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
            {BENEFITS.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex items-start gap-3 py-5 lg:px-6 lg:first:pl-0">
                <Icon className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
                <div>
                  <p className="font-medium">{title}</p>
                  <p className="text-sm text-muted">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {catalogEmpty ? (
        <Container>
          <EmptyState
            icon={Store}
            title="Products are on their way"
            description="The catalogue is empty right now. Please check back soon."
          />
        </Container>
      ) : null}

      {categories.isPending || roots.length > 0 ? (
        <Container className="pt-14">
          <SectionHeading title="Shop by category" to="/categories" />
          {categories.isPending ? (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
              {Array.from({ length: 3 }, (_, index) => (
                <Skeleton key={index} className="h-24 w-full" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
              {roots.map((category) => (
                <CategoryTile key={category._id} category={category} />
              ))}
            </div>
          )}
        </Container>
      ) : null}

      {featured.isError && latest.isError ? (
        <Container>
          <ErrorState
            title="Products couldn't be loaded"
            error={featured.error}
            onRetry={() => {
              void featured.refetch();
              void latest.refetch();
            }}
          />
        </Container>
      ) : null}

      {featured.isPending || featuredProducts.length > 0 ? (
        <Container className="pt-14">
          <SectionHeading
            title="Featured products"
            to="/products?featured=true"
          />
          {featured.isPending ? (
            <ProductGridSkeleton count={4} className="lg:grid-cols-4" />
          ) : (
            <ProductGrid products={featuredProducts} className="lg:grid-cols-4" />
          )}
        </Container>
      ) : null}

      {latest.isPending || latestProducts.length > 0 ? (
        <Container className="pt-14">
          <SectionHeading title="New arrivals" to="/products?sort=newest" />
          {latest.isPending ? (
            <ProductGridSkeleton count={4} className="lg:grid-cols-4" />
          ) : (
            <ProductGrid products={latestProducts} className="lg:grid-cols-4" />
          )}
        </Container>
      ) : null}
    </>
  );
}
