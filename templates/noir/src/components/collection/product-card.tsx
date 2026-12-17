import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Product } from "@/lib/catalog";
import { AtelierStage } from "@/components/visual/atelier-stage";
import { cn } from "@/lib/utils";

interface ProductCardProps {
  product: Product;
  className?: string;
  featured?: boolean;
  titleAs?: "h2" | "h3" | "p";
}

export function ProductCard({
  product,
  className,
  featured = false,
  titleAs: TitleTag = "h3",
}: ProductCardProps) {
  return (
    <Link href={`/collection/${product.slug}`} prefetch={false} className={cn("group block", className)}>
      <article className="cut-panel h-full overflow-hidden transition-[transform,border-color,box-shadow] duration-[var(--duration-normal)] group-hover:-translate-y-1 group-hover:border-[color:var(--border-strong)] group-hover:shadow-[0_32px_80px_-60px_var(--shadow-glow-strong)]">
        <div className="relative overflow-hidden">
          <div className="transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]">
          <AtelierStage
            tone={product.tone}
            compact={!featured}
            className={cn(featured && "min-h-[20rem] md:min-h-[26rem]")}
          />
          </div>
          <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-4">
            <span className="luxury-pill bg-background/72">{product.capsule}</span>
            <span className="luxury-pill border-primary/35 bg-primary/10 text-primary">{product.price}</span>
          </div>
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-full border-t border-border bg-background/95 p-4 transition-transform duration-[600ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0"
          >
            <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.3em] text-primary">
              View product <ArrowUpRight size={12} />
            </span>
          </div>
        </div>
        <div className="flex flex-col gap-4 p-5 lg:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="eyebrow mb-2">{product.category}</p>
              <TitleTag className={cn("font-display leading-none", featured ? "text-[2.2rem]" : "text-[2rem]")}>
                {product.name}
              </TitleTag>
            </div>
            {featured ? (
              <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-primary">{product.eyebrow}</p>
            ) : null}
          </div>
          <p className="text-sm leading-7 text-muted-foreground">{product.description}</p>
          <div className={cn("mt-auto grid gap-3", featured && "md:grid-cols-3")}>
            {product.highlights.map((highlight, index) => (
              <div key={highlight} className={cn("border-t border-border pt-3", !featured && "flex items-baseline gap-4")}>
                <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-primary">0{index + 1}</p>
                <p className={cn("text-sm leading-6 text-muted-foreground", featured && "mt-2")}>{highlight}</p>
              </div>
            ))}
          </div>
        </div>
      </article>
    </Link>
  );
}
