import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { publicCatalogueApi } from "../services/publicCatalogueApi";
import { ResponsiveImage } from "../components/common/ResponsiveImage";
import { CardGridSkeleton } from "../components/common/CardGridSkeleton";

export function BlogsPage() {
  const { data: blogs = [], isLoading } = useQuery({ queryKey: ["public-blogs"], queryFn: publicCatalogueApi.getBlogs });

  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <h1 className="font-display text-5xl font-semibold">Blogs</h1>
      {isLoading ? <CardGridSkeleton /> : <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {blogs.map((blog) => (
          <Link className="flex h-full min-h-[390px] flex-col overflow-hidden rounded-[1.5rem] bg-white shadow-soft" to={`/blogs/${blog.slug}`} key={blog.id}>
            {blog.coverImage ? <ResponsiveImage className="aspect-video w-full object-cover" src={blog.coverImage} alt={blog.title} width={700} widths={[320, 500, 700]} sizes="(min-width: 1024px) 25vw, 50vw" /> : null}
            <div className="flex flex-1 flex-col p-5">
            <h2 className="font-display text-xl font-semibold leading-tight">{blog.title}</h2>
            <p className="mt-3 line-clamp-4 text-justify text-sm leading-6 text-ink/60">{blog.excerpt}</p>
            <span className="mt-auto pt-4 text-sm font-semibold text-ink underline-offset-4 hover:underline">Read {blog.title}</span>
            </div>
          </Link>
        ))}
      </div>}
    </section>
  );
}
