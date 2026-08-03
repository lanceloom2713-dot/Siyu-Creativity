import { useInfiniteQuery } from "@tanstack/react-query";
import { useParams } from "react-router-dom";
import { ProductCard } from "../components/product/ProductCard";
import { publicCatalogueApi } from "../services/publicCatalogueApi";
import { CardGridSkeleton } from "../components/common/CardGridSkeleton";
import { ResponsiveImage } from "../components/common/ResponsiveImage";
import { PageSeo } from "../components/common/PageSeo";

export function CategoryDetailsPage() {
  const { slug = "" } = useParams();
  const { data, isLoading, fetchNextPage, hasNextPage, isFetchingNextPage } = useInfiniteQuery({
    queryKey: ["public-category", slug],
    queryFn: ({ pageParam }) => publicCatalogueApi.getCategory(slug, pageParam, 8),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => lastPage.pagination?.hasMore ? lastPage.pagination.page + 1 : undefined,
    enabled: Boolean(slug)
  });
  const category = data?.pages[0]?.category;
  const products = data?.pages.flatMap((page) => page.products) ?? [];

  if (isLoading) {
    return <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8"><CardGridSkeleton count={8} /></section>;
  }

  if (!category) {
    return <section className="mx-auto max-w-7xl px-4 py-20">Category not found.</section>;
  }

  return (
    <section>
      <PageSeo
        title={category.seo.metaTitle}
        description={category.seo.metaDescription}
        pathname={`/categories/${category.slug}`}
        image={category.banner}
        structuredData={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: "https://www.siyucreativity.com" },
            { "@type": "ListItem", position: 2, name: "Categories", item: "https://www.siyucreativity.com/categories" },
            { "@type": "ListItem", position: 3, name: category.name, item: `https://www.siyucreativity.com/categories/${category.slug}` }
          ]
        }}
      />
      <div className="relative h-[340px] overflow-hidden">
        <ResponsiveImage className="h-full w-full object-cover" src={category.banner} alt={category.name} width={1600} widths={[640, 1000, 1600]} priority sizes="100vw" />
        <div className="absolute inset-0 bg-ink/35" />
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-7xl px-4 py-10 text-white sm:px-6 lg:px-8">
          <h1 className="font-display text-5xl font-semibold">{category.name}</h1>
          <p className="mt-3 max-w-2xl text-white/82">{category.description}</p>
        </div>
      </div>
      <div className="mx-auto grid max-w-7xl gap-5 px-4 py-12 sm:px-6 sm:grid-cols-2 lg:grid-cols-4 lg:px-8">
        {products.map((product) => (
          <ProductCard product={product} key={product.id} />
        ))}
      </div>
      {hasNextPage ? (
        <div className="pb-14 text-center">
          <button className="rounded-full bg-ink px-6 py-3 text-sm font-semibold text-white disabled:opacity-60" disabled={isFetchingNextPage} onClick={() => fetchNextPage()} type="button">
            {isFetchingNextPage ? "Loading..." : "Load more products"}
          </button>
        </div>
      ) : null}
    </section>
  );
}
