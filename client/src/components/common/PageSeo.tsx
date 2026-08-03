import { useEffect } from "react";

type PageSeoProps = {
  title: string;
  description: string;
  pathname: string;
  image?: string;
  type?: "website" | "article";
  structuredData?: Record<string, unknown> | Array<Record<string, unknown>>;
};

const upsertNamedMeta = (name: string, content: string) => {
  let element = document.querySelector<HTMLMetaElement>(`meta[name="${name}"]`);
  if (!element) {
    element = document.createElement("meta");
    element.name = name;
    document.head.appendChild(element);
  }
  element.content = content;
};

const upsertPropertyMeta = (property: string, content: string) => {
  let element = document.querySelector<HTMLMetaElement>(`meta[property="${property}"]`);
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute("property", property);
    document.head.appendChild(element);
  }
  element.content = content;
};

export function PageSeo({ title, description, pathname, image, type = "website", structuredData }: PageSeoProps) {
  const structuredDataJson = structuredData ? JSON.stringify(structuredData) : "";
  useEffect(() => {
    const canonicalUrl = `https://www.siyucreativity.com${pathname}`;
    document.title = title;
    upsertNamedMeta("description", description);
    upsertPropertyMeta("og:title", title);
    upsertPropertyMeta("og:description", description);
    upsertPropertyMeta("og:url", canonicalUrl);
    upsertPropertyMeta("og:type", type);
    upsertNamedMeta("twitter:card", image ? "summary_large_image" : "summary");
    upsertNamedMeta("twitter:title", title);
    upsertNamedMeta("twitter:description", description);
    if (image) {
      upsertPropertyMeta("og:image", image);
      upsertNamedMeta("twitter:image", image);
    }

    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;

    const existing = document.querySelector<HTMLScriptElement>('#route-structured-data');
    existing?.remove();
    if (structuredDataJson) {
      const script = document.createElement("script");
      script.id = "route-structured-data";
      script.type = "application/ld+json";
      script.text = structuredDataJson;
      document.head.appendChild(script);
    }

    return () => document.querySelector('#route-structured-data')?.remove();
  }, [description, image, pathname, structuredDataJson, title, type]);

  return null;
}
