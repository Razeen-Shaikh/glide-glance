import Link from "next/link";
import { NewsletterForm } from "@/components/store/newsletter-form";

const columns = [
  {
    title: "Shop",
    links: [
      ["All products", "/products"],
      ["New arrivals", "/products?sort=newest"],
      ["Offers", "/products?sort=popularity"],
    ],
  },
  {
    title: "Help",
    links: [
      ["Shipping", "/help/shipping"],
      ["Returns", "/help/returns"],
      ["Track an order", "/track"],
      ["Contact", "/help/contact"],
    ],
  },
  {
    title: "Company",
    links: [
      ["Privacy", "/help/privacy"],
      ["Terms", "/help/terms"],
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="mt-28 border-t border-border/70 bg-[linear-gradient(180deg,color-mix(in_oklab,var(--card)_70%,transparent),var(--surface-mist))]">
      <div className="mx-auto grid max-w-6xl gap-12 px-4 py-16 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div className="grid gap-4">
          <p className="font-display text-3xl font-bold tracking-tight">
            <span className="brand-mark">Glide Glance</span>
          </p>
          <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
            Considered goods for everyday living, packed in Bengaluru and shipped across India.
          </p>
          <NewsletterForm />
        </div>
        {columns.map((column) => (
          <div key={column.title} className="grid content-start gap-3 text-sm">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-primary">{column.title}</p>
            {column.links.map(([label, href]) => (
              <Link key={label} href={href} className="text-muted-foreground transition hover:text-foreground">
                {label}
              </Link>
            ))}
          </div>
        ))}
      </div>
      <div className="border-t border-border/70">
        <p className="mx-auto max-w-6xl px-4 py-4 text-xs text-muted-foreground">Glide Glance. Prices include GST.</p>
      </div>
    </footer>
  );
}
