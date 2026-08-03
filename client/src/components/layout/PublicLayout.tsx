import { lazy, Suspense, useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import { SeoSync } from "../common/SeoSync";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { useWebsiteSettings } from "../../hooks/useWebsiteSettings";

const FloatingWhatsApp = lazy(() => import("./FloatingWhatsApp").then((module) => ({ default: module.FloatingWhatsApp })));

function DeferredWhatsApp() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const show = () => setReady(true);
    const idleWindow = window as Window & { requestIdleCallback?: (callback: () => void, options?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
    const idleId = idleWindow.requestIdleCallback?.(show, { timeout: 2500 });
    const timerId = idleId === undefined ? window.setTimeout(show, 2000) : undefined;
    return () => {
      if (idleId !== undefined) idleWindow.cancelIdleCallback?.(idleId);
      if (timerId !== undefined) window.clearTimeout(timerId);
    };
  }, []);

  return ready ? <Suspense fallback={null}><FloatingWhatsApp /></Suspense> : null;
}

export function PublicLayout() {
  useWebsiteSettings();
  return (
    <div className="min-h-screen bg-porcelain text-ink">
      <SeoSync />
      <Header />
      <main>
        <Outlet />
      </main>
      <DeferredWhatsApp />
      <div className="content-auto"><Footer /></div>
    </div>
  );
}
