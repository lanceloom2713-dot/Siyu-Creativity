import { Blog } from "../models/Blog.js";
import { Category } from "../models/Category.js";
import { ContactEnquiry } from "../models/ContactEnquiry.js";
import { Faq } from "../models/Faq.js";
import { HomepageSection } from "../models/HomepageSection.js";
import { Product } from "../models/Product.js";
import { SeoPage } from "../models/SeoPage.js";
import { WebsiteSetting } from "../models/WebsiteSetting.js";
import { sendContactEnquiryEmail } from "../services/email.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { contactEnquirySchema } from "../validators/contact.validator.js";

const categoryCardFields = "name slug description image banner featured displayOrder seo";
const productCardFields = "name slug shortDescription gallery featured trending active displayOrder seo categories";
const blogCardFields = "title slug excerpt coverImage status tags seo publishAt createdAt";

const isCloudinaryImage = (value: unknown) => String(value ?? "").startsWith("https://res.cloudinary.com/");

const sanitizeHomepageContent = (content: Record<string, unknown> = {}) => {
  const heroImage = isCloudinaryImage(content.heroImage) ? String(content.heroImage) : "";
  const heroImages = String(content.heroImages ?? "")
    .split(/\r?\n|,/)
    .map((item) => item.trim())
    .filter(isCloudinaryImage);

  return {
    ...content,
    heroImage,
    heroImages: (heroImages.length ? heroImages : heroImage ? [heroImage] : []).join("\n")
  };
};

export const getHome = asyncHandler(async (_req, res) => {
  const [homepageSection, categories, products] = await Promise.all([
    HomepageSection.findOne({ key: "homepage", active: true }).select("key content displayOrder active").lean(),
    Category.find({ active: true }).select(categoryCardFields).sort({ featured: -1, displayOrder: 1, createdAt: -1 }).limit(4).lean(),
    Product.find({ active: true }).select(productCardFields).slice("gallery", 1).populate("categories", "name slug").sort({ featured: -1, displayOrder: 1, createdAt: -1 }).limit(8).lean()
  ]);

  const sections = homepageSection
    ? [{ ...homepageSection, content: sanitizeHomepageContent((homepageSection.content ?? {}) as Record<string, unknown>) }]
    : [];

  res.json({ sections, categories, products });
});

export const listCategories = asyncHandler(async (_req, res) => {
  const categories = await Category.find({ active: true }).select(categoryCardFields).sort({ displayOrder: 1 }).lean();
  res.json({ categories });
});

export const getCategory = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(24, Math.max(1, Number(req.query.limit) || 8));
  const category = await Category.findOne({ slug: req.params.slug, active: true }).select(categoryCardFields).lean();
  if (!category) return res.status(404).json({ message: "Category not found" });

  const filter = { active: true, categories: category._id };
  const [products, total] = await Promise.all([
    Product.find(filter).select(productCardFields).slice("gallery", 1).populate("categories", "name slug").sort({ displayOrder: 1, createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Product.countDocuments(filter)
  ]);
  return res.json({ category, products, pagination: { page, limit, total, pages: Math.ceil(total / limit), hasMore: page * limit < total } });
});

export const listProducts = asyncHandler(async (_req, res) => {
  const products = await Product.find({ active: true }).select(productCardFields).slice("gallery", 1).populate("categories", "name slug").sort({ createdAt: -1 }).lean();
  res.json({ products });
});

export const getProduct = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug, active: true }).populate("categories relatedProducts").lean();
  if (!product) return res.status(404).json({ message: "Product not found" });
  return res.json({ product });
});

export const listBlogs = asyncHandler(async (_req, res) => {
  const blogs = await Blog.find({ status: { $in: ["published", "active"] } }).select(blogCardFields).sort({ publishAt: -1, createdAt: -1 }).lean();
  res.json({ blogs });
});

export const getBlog = asyncHandler(async (req, res) => {
  const blog = await Blog.findOne({ slug: req.params.slug, status: { $in: ["published", "active"] } }).lean();
  if (!blog) return res.status(404).json({ message: "Blog not found" });
  return res.json({ blog });
});

export const listFaqs = asyncHandler(async (_req, res) => {
  const faqs = await Faq.find({ active: true }).sort({ displayOrder: 1 }).lean();
  res.json({ faqs });
});

export const listSeoPages = asyncHandler(async (_req, res) => {
  const seo = await SeoPage.find({ active: true }).sort({ page: 1 }).lean();
  res.json({ seo });
});

export const getWebsiteSettings = asyncHandler(async (_req, res) => {
  const settings = await WebsiteSetting.findOne({ key: "website" }).lean();
  res.json({ settings: settings?.value ?? {} });
});

const xmlEscape = (value: unknown) => String(value ?? "")
  .replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;")
  .replaceAll('"', "&quot;")
  .replaceAll("'", "&apos;");

export const getSitemap = asyncHandler(async (_req, res) => {
  const [categories, products, blogs] = await Promise.all([
    Category.find({ active: true }).select("slug updatedAt").lean(),
    Product.find({ active: true }).select("slug updatedAt").lean(),
    Blog.find({ status: { $in: ["published", "active"] } }).select("slug updatedAt").lean()
  ]);
  const origin = "https://www.siyucreativity.com";
  const staticPages = ["", "/categories", "/blogs", "/about", "/contact", "/faqs"];
  const entries = [
    ...staticPages.map((path) => ({ url: `${origin}${path}`, updatedAt: undefined })),
    ...categories.map((item) => ({ url: `${origin}/categories/${encodeURIComponent(item.slug)}`, updatedAt: item.updatedAt })),
    ...products.map((item) => ({ url: `${origin}/products/${encodeURIComponent(item.slug)}`, updatedAt: item.updatedAt })),
    ...blogs.map((item) => ({ url: `${origin}/blogs/${encodeURIComponent(item.slug)}`, updatedAt: item.updatedAt }))
  ];
  const urls = entries.map(({ url, updatedAt }) => {
    const lastModified = updatedAt ? `<lastmod>${new Date(updatedAt).toISOString()}</lastmod>` : "";
    return `<url><loc>${xmlEscape(url)}</loc>${lastModified}</url>`;
  }).join("");

  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=3600, s-maxage=21600, stale-while-revalidate=86400");
  res.send(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`);
});

export const createContactEnquiry = asyncHandler(async (req, res) => {
  const payload = contactEnquirySchema.parse(req.body);
  const settings = await WebsiteSetting.findOne({ key: "website" });
  const recipientEmail = String(process.env.ENQUIRY_TO_EMAIL || settings?.value?.enquiryEmail || settings?.value?.email || "siyucreativity11@gmail.com");
  const enquiry = await ContactEnquiry.create({ ...payload, recipientEmail });

  let emailSent = false;
  let emailError = "";
  if (recipientEmail) {
    try {
      const result = await sendContactEnquiryEmail({ ...payload, recipientEmail });
      emailSent = result.sent;
      emailError = result.sent ? "" : result.reason ?? "Email provider did not send the message";
    } catch (error) {
      emailError = error instanceof Error ? error.message : "Email send failed";
      console.warn(emailError);
    }
  }

  if (emailSent || emailError) {
    enquiry.emailSent = emailSent;
    enquiry.emailError = emailError;
    await enquiry.save();
  }

  res.status(201).json({ enquiry, emailSent });
});
