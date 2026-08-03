import { Outlet } from "react-router-dom";
import { SeoSync } from "../common/SeoSync";
import { FloatingWhatsApp } from "./FloatingWhatsApp";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { useWebsiteSettings } from "../../hooks/useWebsiteSettings";

export function PublicLayout() {
  useWebsiteSettings();
  return (
    <div className="min-h-screen bg-porcelain text-ink">
      <SeoSync />
      <Header />
      <main>
        <Outlet />
      </main>
      <FloatingWhatsApp />
      <Footer />
    </div>
  );
}
