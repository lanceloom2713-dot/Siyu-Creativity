import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { MessageCircle, Send } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { products as fallbackProducts } from "../constants/catalogue";
import { ProductCard } from "../components/product/ProductCard";
import { publicCatalogueApi } from "../services/publicCatalogueApi";
import { createProductWhatsappUrl } from "../utils/whatsapp";
import { useWebsiteSettings } from "../hooks/useWebsiteSettings";
import { ResponsiveImage } from "../components/common/ResponsiveImage";
import { PageSeo } from "../components/common/PageSeo";

export function ProductDetailsPage() {
  const { slug = "" } = useParams();
  const { data: product, isLoading } = useQuery({ queryKey: ["public-product", slug], queryFn: () => publicCatalogueApi.getProduct(slug), enabled: Boolean(slug) });
  const { data: settings } = useWebsiteSettings();
  const [activeImage, setActiveImage] = useState("");

  useEffect(() => {
    if (product?.gallery[0]) setActiveImage(product.gallery[0]);
  }, [product?.id, product?.gallery]);

  if (isLoading) {
    return <section className="mx-auto max-w-7xl px-4 py-20">Loading product...</section>;
  }

  if (!product) {
    return <section className="mx-auto max-w-7xl px-4 py-20">Product not found.</section>;
  }

  const related = fallbackProducts.filter((item) => product.relatedProductSlugs.includes(item.slug));
  const selectedImage = activeImage || product.gallery[0];
  const categorySlug = product.categorySlugs[0];
  const productUrl = `https://www.siyucreativity.com/products/${product.slug}`;
  const breadcrumbs = [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://www.siyucreativity.com" },
    { "@type": "ListItem", position: 2, name: "Categories", item: "https://www.siyucreativity.com/categories" },
    ...(categorySlug ? [{ "@type": "ListItem", position: 3, name: categorySlug.replace(/-/g, " "), item: `https://www.siyucreativity.com/categories/${categorySlug}` }] : []),
    { "@type": "ListItem", position: categorySlug ? 4 : 3, name: product.name, item: productUrl }
  ];

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <PageSeo
        title={product.seo.metaTitle}
        description={product.seo.metaDescription}
        pathname={`/products/${product.slug}`}
        image={product.gallery[0]}
        structuredData={[
          {
            "@context": "https://schema.org",
            "@type": "Product",
            name: product.name,
            description: product.shortDescription,
            image: product.gallery,
            url: productUrl,
            brand: { "@type": "Brand", name: "Siyu Creativity" }
          },
          { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: breadcrumbs }
        ]}
      />
      <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="grid gap-4">
          <ResponsiveImage className="aspect-[4/3] w-full rounded-[2rem] border border-ink/5 object-cover shadow-soft" src={selectedImage} alt={product.name} width={1000} height={750} widths={[480, 720, 1000]} quality="good" priority sizes="(min-width: 1280px) 650px, (min-width: 1024px) 52vw, calc(100vw - 32px)" />
          <div className="grid grid-cols-4 gap-3">
            {product.gallery.map((item) => (
              <button aria-label={`Show ${product.name} image ${product.gallery.indexOf(item) + 1}`} className={`min-h-11 min-w-11 overflow-hidden rounded-2xl border ${item === selectedImage ? "border-ink" : "border-transparent"}`} key={item} onClick={() => setActiveImage(item)} type="button">
                <ResponsiveImage className="aspect-square w-full object-cover" src={item} alt="" width={180} height={180} widths={[96, 140, 180]} quality="low" sizes="(min-width: 1024px) 150px, 25vw" />
              </button>
            ))}
          </div>
          {product.video ? <video className="aspect-video rounded-2xl object-cover shadow-soft" src={product.video} controls /> : null}
        </div>
        <div className="rounded-[2rem] border border-ink/5 bg-white/70 p-5 shadow-soft backdrop-blur sm:p-7">
          <p className="text-sm font-bold uppercase tracking-[0.24em] text-ink/65">Catalogue product</p>
          <h1 className="mt-3 font-display text-4xl font-semibold leading-tight md:text-5xl">{product.name}</h1>
          <div className="mt-5 whitespace-pre-line text-justify text-base leading-7 text-ink/70">{product.longDescription}</div>
          <div className="mt-8 grid gap-3">
            {product.features.map((feature) => (
              <div className="rounded-2xl border border-ink/10 bg-white p-4 text-sm font-medium" key={feature}>
                {feature}
              </div>
            ))}
          </div>
          {product.tags.length ? (
            <div className="mt-6 flex flex-wrap gap-2">
              {product.tags.map((tag) => (
                <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-ink/60" key={tag}>
                  {tag}
                </span>
              ))}
            </div>
          ) : null}
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-semibold text-white shadow-soft transition hover:-translate-y-0.5"
              href={createProductWhatsappUrl(product.name, settings?.whatsapp)}
              target="_blank"
              rel="noreferrer"
            >
              <MessageCircle size={17} />
              Enquire on WhatsApp
            </a>
            <Link className="inline-flex items-center gap-2 rounded-full border border-ink/15 bg-white px-6 py-3 text-sm font-semibold shadow-soft transition hover:-translate-y-0.5" to="/contact">
              <Send size={17} />
              Contact Form
            </Link>
          </div>
        </div>
      </div>
      {related.length ? (
        <div className="mt-16">
          <h2 className="font-display text-4xl font-semibold">Related products</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard product={item} key={item.id} />
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}
