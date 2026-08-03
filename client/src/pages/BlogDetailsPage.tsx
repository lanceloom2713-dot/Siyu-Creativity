import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router-dom";
import { publicCatalogueApi } from "../services/publicCatalogueApi";
import { PageSeo } from "../components/common/PageSeo";
import { ResponsiveImage } from "../components/common/ResponsiveImage";

export function BlogDetailsPage() {
  const { slug = "" } = useParams();
  const { data: blog, isLoading } = useQuery({ queryKey: ["public-blog", slug], queryFn: () => publicCatalogueApi.getBlog(slug), enabled: Boolean(slug) });

  if (isLoading) {
    return <section className="mx-auto max-w-3xl px-4 py-20">Loading blog...</section>;
  }

  if (!blog) {
    return <section className="mx-auto max-w-3xl px-4 py-20">Blog not found.</section>;
  }

  return (
    <article className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <PageSeo
        title={blog.seo.metaTitle}
        description={blog.seo.metaDescription}
        pathname={`/blogs/${blog.slug}`}
        image={blog.coverImage}
        type="article"
        structuredData={[
          {
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            headline: blog.title,
            description: blog.excerpt,
            image: blog.coverImage,
            datePublished: blog.publishedAt,
            author: { "@type": "Organization", name: "Siyu Creativity" },
            publisher: { "@type": "Organization", name: "Siyu Creativity", url: "https://www.siyucreativity.com" },
            mainEntityOfPage: `https://www.siyucreativity.com/blogs/${blog.slug}`
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: "https://www.siyucreativity.com" },
              { "@type": "ListItem", position: 2, name: "Blogs", item: "https://www.siyucreativity.com/blogs" },
              { "@type": "ListItem", position: 3, name: blog.title, item: `https://www.siyucreativity.com/blogs/${blog.slug}` }
            ]
          }
        ]}
      />
      {blog.coverImage ? <ResponsiveImage className="mb-8 aspect-video w-full rounded-[1.5rem] object-cover shadow-soft" src={blog.coverImage} alt={blog.title} width={1000} height={563} widths={[480, 720, 1000]} priority sizes="(min-width: 1024px) 896px, calc(100vw - 32px)" /> : null}
      <h1 className="font-display text-4xl font-semibold leading-tight md:text-5xl">{blog.title}</h1>
      <div className="mt-6 whitespace-pre-line text-justify text-lg leading-9 text-ink/70">{blog.content}</div>
    </article>
  );
}
