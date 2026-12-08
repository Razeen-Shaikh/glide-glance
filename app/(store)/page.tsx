import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { GridSkeleton, ProductRow, type CardModel } from "@/components/store/product-card";
import { Button } from "@/components/ui/button";
import { getHomeCatalog } from "@/services/catalog";

export default function HomePage() {
  return (
    <Suspense fallback={<HomeFallback />}>
      <HomeContent />
    </Suspense>
  );
}

function HomeFallback() {
  return (
    <div className="grid gap-16">
      <div className="relative left-1/2 h-[calc(100svh-7.5rem)] w-screen -translate-x-1/2 animate-pulse bg-muted" />
      <GridSkeleton />
    </div>
  );
}

async function HomeContent() {
  await connection();
  const home = await getHomeCatalog();
  const hero = home.featured[0] ?? home.newArrivals[0] ?? null;
  return (
    <div className="grid gap-24">
      <Hero product={hero} />
      <section className="grid gap-10 md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] md:items-end">
        <div className="grid gap-4">
          <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-primary">Shop by room</p>
          <h2 className="font-display max-w-sm text-4xl font-semibold tracking-tight md:text-5xl">
            Four quiet departments.
          </h2>
          <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
            Soft apparel, grounded footwear, and home pieces that keep their shape through daily use.
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {home.categories.map((category, index) => (
            <Link
              key={category.slug}
              href={`/products?category=${category.slug}`}
              className="group relative overflow-hidden border border-border/80 bg-card/70 px-5 py-7 shadow-[0_1px_0_color-mix(in_oklab,var(--foreground)_6%,transparent)] transition duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:bg-card"
              style={{ transitionDelay: `${index * 40}ms` }}
            >
              <span className="absolute inset-y-0 left-0 w-1 bg-primary/0 transition group-hover:bg-primary" />
              <h3 className="font-display text-xl font-semibold transition group-hover:text-primary">{category.name}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{category.description}</p>
            </Link>
          ))}
        </div>
      </section>
      <ProductRow title="Featured" products={home.featured} href="/products" />
      <ProductRow title="Trending" products={home.trending} href="/products?sort=popularity" />
      <ProductRow title="Best sellers" products={home.bestSellers} href="/products?sort=popularity" />
      <ProductRow title="New arrivals" products={home.newArrivals} href="/products?sort=newest" />
      <ProductRow title="Special offers" products={home.offers} href="/products" />
      {home.categories.map((category) => (
        <ProductRow
          key={category.slug}
          title={category.name}
          products={category.products}
          href={`/products?category=${category.slug}`}
        />
      ))}
    </div>
  );
}

function Hero({ product }: { product: CardModel | null }) {
  return (
    <section className="relative left-1/2 isolate -mt-8 min-h-[calc(100svh-7.5rem)] w-screen -translate-x-1/2 overflow-hidden md:-mt-10">
      {product?.image ? (
        <Image
          src={product.image}
          alt={product.imageAlt}
          fill
          priority
          sizes="100vw"
          className="motion-drift object-cover"
        />
      ) : (
        <div className="absolute inset-0 bg-[linear-gradient(145deg,oklch(0.28_0.05_155),oklch(0.42_0.08_85))]" />
      )}
      <div className="hero-scrim absolute inset-0" />
      <div className="relative mx-auto flex min-h-[calc(100svh-7.5rem)] max-w-6xl flex-col justify-end gap-5 px-4 pb-12 pt-20 text-[#f4f1e8] md:pb-16">
        <p className="motion-rise font-display text-[clamp(2.75rem,8vw,5.75rem)] font-extrabold leading-[0.92] tracking-tight text-white drop-shadow-[0_2px_24px_rgba(0,0,0,0.35)]">
          Glide Glance
        </p>
        <h1 className="motion-rise-delay max-w-xl font-display text-2xl font-medium tracking-tight text-balance text-[#f4f1e8]/95 md:text-4xl">
          Objects with a longer life.
        </h1>
        <p className="motion-rise-delay max-w-md text-sm leading-relaxed text-[#f4f1e8]/75 md:text-base">
          Apparel, footwear, and home pieces chosen for material, fit, and the way they wear in. Free standard shipping
          over ₹999.
        </p>
        <div className="motion-rise-late flex flex-wrap gap-3 pt-2">
          <Button asChild size="lg" className="bg-[#c4a15a] text-[#1a241c] hover:brightness-110">
            <Link href="/products">Shop the edit</Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="border-[#f4f1e8]/40 bg-transparent text-[#f4f1e8] hover:border-[#f4f1e8] hover:bg-[#f4f1e8]/10 hover:text-[#f4f1e8]"
          >
            <Link href="/products?sort=newest">New arrivals</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
