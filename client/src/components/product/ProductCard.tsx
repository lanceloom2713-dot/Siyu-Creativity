import { MessageCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { ResponsiveImage } from "../common/ResponsiveImage";
import { useWebsiteSettings } from "../../hooks/useWebsiteSettings";
import { publicCatalogueApi } from "../../services/publicCatalogueApi";
import type { Product } from "../../types/catalogue";
import { createProductWhatsappUrl } from "../../utils/whatsapp";

export function ProductCard({ product }: { product: Product }) {
  const { data: settings } = useWebsiteSettings();
  const queryClient = useQueryClient();
  const prefetch = () => queryClient.prefetchQuery({ queryKey: ["public-product", product.slug], queryFn: () => publicCatalogueApi.getProduct(product.slug), staleTime: 5 * 60 * 1000 });

  return (
    <article className="group flex h-full min-h-[520px] flex-col overflow-hidden rounded-[1.5rem] border border-ink/5 bg-white shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <Link to={`/products/${product.slug}`} onMouseEnter={prefetch} onFocus={prefetch}>
        <div className="aspect-[4/3] overflow-hidden">
          <ResponsiveImage className="h-full w-full object-cover transition duration-500 group-hover:scale-105" src={product.gallery[0]} alt={product.name} width={560} height={420} widths={[280, 420, 560]} quality="low" sizes="(min-width: 1280px) 288px, (min-width: 1024px) 25vw, (min-width: 640px) 50vw, calc(100vw - 32px)" />
        </div>
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap gap-2">
          {product.trending ? <span className="rounded-full bg-blush px-3 py-1 text-xs font-semibold text-ink/75">Trending</span> : null}
          {product.featured ? <span className="rounded-full bg-mint px-3 py-1 text-xs font-semibold text-ink/75">Featured</span> : null}
        </div>
        <Link to={`/products/${product.slug}`} onMouseEnter={prefetch} onFocus={prefetch}>
          <h3 className="mt-4 font-display text-xl font-semibold leading-tight transition group-hover:text-ink/75">{product.name}</h3>
        </Link>
        <p className="mt-2 line-clamp-4 text-justify text-sm leading-6 text-ink/60">{product.shortDescription}</p>
        <Link aria-label={`Read more about ${product.name}`} className="mt-3 text-sm font-semibold text-ink underline-offset-4 hover:underline" to={`/products/${product.slug}`}>
          View {product.name}
        </Link>
        <a
          className="mt-auto inline-flex w-fit items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white shadow-soft transition hover:-translate-y-0.5"
          href={createProductWhatsappUrl(product.name, settings?.whatsapp)}
          target="_blank"
          rel="noreferrer"
        >
          <MessageCircle size={16} />
          Enquire on WhatsApp
        </a>
      </div>
    </article>
  );
}
