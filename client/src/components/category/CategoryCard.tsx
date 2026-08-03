import { Link } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { publicCatalogueApi } from "../../services/publicCatalogueApi";
import type { Category } from "../../types/catalogue";
import { ResponsiveImage } from "../common/ResponsiveImage";

export function CategoryCard({ category }: { category: Category }) {
  const queryClient = useQueryClient();
  const prefetch = () => queryClient.prefetchInfiniteQuery({
    queryKey: ["public-category", category.slug],
    queryFn: ({ pageParam }) => publicCatalogueApi.getCategory(category.slug, pageParam as number, 8),
    initialPageParam: 1
  });

  return (
    <Link className="group flex h-full min-h-[460px] flex-col overflow-hidden rounded-[1.5rem] border border-ink/5 bg-white shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-xl" to={`/categories/${category.slug}`} onMouseEnter={prefetch} onFocus={prefetch}>
      <div className="aspect-[4/3] overflow-hidden">
        <ResponsiveImage className="h-full w-full object-cover transition duration-500 group-hover:scale-105" src={category.image} alt={category.name} width={560} height={420} widths={[280, 420, 560]} quality="low" sizes="(min-width: 1280px) 288px, (min-width: 1024px) 25vw, (min-width: 640px) 50vw, calc(100vw - 32px)" />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-xl font-semibold leading-tight transition group-hover:text-ink/75">{category.name}</h3>
        <p className="mt-2 line-clamp-5 text-justify text-sm leading-6 text-ink/60">{category.description}</p>
        <span className="mt-auto pt-4 text-sm font-semibold text-ink underline-offset-4 group-hover:underline">Explore {category.name}</span>
      </div>
    </Link>
  );
}
