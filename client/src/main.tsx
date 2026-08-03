import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { dehydrate, hydrate, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import App from "./App";
import "./styles/globals.css";
import { observeWebVitals } from "./utils/performance";
import { isFallbackData } from "./services/publicCatalogueApi";

const CACHE_KEY = "siyu-catalogue-cache-v2";
const LEGACY_CACHE_KEY = "siyu-catalogue-cache-v1";
const CACHE_MAX_AGE = 30 * 60 * 1000;

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      gcTime: 30 * 60 * 1000,
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
      refetchInterval: (query) => isFallbackData(query.state.data) ? 5_000 : false,
      retry: 1
    }
  }
});

try {
  localStorage.removeItem(LEGACY_CACHE_KEY);
  const cached = JSON.parse(localStorage.getItem(CACHE_KEY) ?? "null") as { savedAt?: number; state?: unknown } | null;
  if (cached?.savedAt && cached.state && Date.now() - cached.savedAt < CACHE_MAX_AGE) hydrate(queryClient, cached.state);
} catch {
  localStorage.removeItem(CACHE_KEY);
}

let persistTimer = 0;
queryClient.getQueryCache().subscribe(() => {
  window.clearTimeout(persistTimer);
  persistTimer = window.setTimeout(() => {
    try {
      const state = dehydrate(queryClient, {
        shouldDehydrateQuery: (query) => query.state.status === "success" && !isFallbackData(query.state.data)
      });
      localStorage.setItem(CACHE_KEY, JSON.stringify({ savedAt: Date.now(), state }));
    } catch {
      localStorage.removeItem(CACHE_KEY);
    }
  }, 500);
});

observeWebVitals();

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>
);
