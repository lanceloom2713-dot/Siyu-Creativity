import { Router } from "express";
import {
  createContactEnquiry,
  getBlog,
  getCategory,
  getHome,
  getProduct,
  getSitemap,
  getWebsiteSettings,
  listBlogs,
  listCategories,
  listFaqs,
  listProducts,
  listSeoPages
} from "../controllers/public.controller.js";

export const publicRoutes = Router();

publicRoutes.get("/home", getHome);
publicRoutes.get("/sitemap.xml", getSitemap);
publicRoutes.get("/categories", listCategories);
publicRoutes.get("/categories/:slug", getCategory);
publicRoutes.get("/products", listProducts);
publicRoutes.get("/products/:slug", getProduct);
publicRoutes.get("/blogs", listBlogs);
publicRoutes.get("/blogs/:slug", getBlog);
publicRoutes.get("/faqs", listFaqs);
publicRoutes.get("/seo", listSeoPages);
publicRoutes.get("/settings", getWebsiteSettings);
publicRoutes.post("/contact", createContactEnquiry);
