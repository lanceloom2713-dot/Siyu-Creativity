import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "react-router-dom";
import { publicCatalogueApi } from "../../services/publicCatalogueApi";

const normalize = (value: string) => value.toLowerCase().replace(/^https?:\/\/[^/]+/, "").replace(/\/$/, "") || "/";

const upsertMeta = (name: string, content: string) => {
  let tag = document.querySelector<HTMLMetaElement>(`meta[name="${name}"]`);
  if (!tag) {
    tag = document.createElement("meta");
    tag.name = name;
    document.head.appendChild(tag);
  }
  tag.content = content;
};

const upsertPropertyMeta = (property: string, content: string) => {
  let tag = document.querySelector<HTMLMetaElement>(`meta[property="${property}"]`);
  if (!tag) {
    tag = document.createElement("meta");
    tag.setAttribute("property", property);
    document.head.appendChild(tag);
  }
  tag.content = content;
};

const updateCanonical = (pathname: string) => {
  const url = `https://www.siyucreativity.com${pathname === "/" ? "" : pathname}`;
  let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement("link");
    canonical.rel = "canonical";
    document.head.appendChild(canonical);
  }
  canonical.href = url;
  upsertPropertyMeta("og:url", url);
  return url;
};

export function SeoSync() {
  const location = useLocation();
  const { data: seoPages = [] } = useQuery({ queryKey: ["public-seo"], queryFn: publicCatalogueApi.getSeoPages, staleTime: 5 * 60 * 1000 });

  useEffect(() => {
    const route = normalize(location.pathname);
    const seo = seoPages.find((page) => normalize(page.page) === route || page.page.toLowerCase() === route.slice(1));
    const canonical = updateCanonical(location.pathname);
    upsertPropertyMeta("og:type", "website");
    upsertPropertyMeta("og:site_name", "Siyu Creativity");
    if (!seo) {
      upsertPropertyMeta("og:title", document.title);
      upsertPropertyMeta("og:description", document.querySelector<HTMLMetaElement>('meta[name="description"]')?.content ?? "Premium handcrafted gifts and personalized decor.");
      return;
    }

    document.title = seo.metaTitle;
    upsertMeta("description", seo.metaDescription);
    if (seo.keywords) upsertMeta("keywords", seo.keywords);
    upsertPropertyMeta("og:title", seo.metaTitle);
    upsertPropertyMeta("og:description", seo.metaDescription);
    upsertPropertyMeta("og:url", canonical);
  }, [location.pathname, seoPages]);

  return null;
}
