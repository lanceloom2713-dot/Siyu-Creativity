type Metric = { name: "LCP" | "CLS" | "INP"; value: number };

const report = (metric: Metric) => {
  window.dispatchEvent(new CustomEvent("siyu:web-vital", { detail: metric }));
  if (import.meta.env.DEV) console.info(`[performance] ${metric.name}:`, metric.value);
};

export function observeWebVitals() {
  if (!("PerformanceObserver" in window)) return;

  try {
    new PerformanceObserver((list) => {
      const entries = list.getEntries();
      const last = entries[entries.length - 1];
      if (last) report({ name: "LCP", value: Math.round(last.startTime) });
    }).observe({ type: "largest-contentful-paint", buffered: true });

    let cls = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as Array<PerformanceEntry & { value?: number; hadRecentInput?: boolean }>) {
        if (!entry.hadRecentInput) cls += entry.value ?? 0;
      }
      report({ name: "CLS", value: Number(cls.toFixed(3)) });
    }).observe({ type: "layout-shift", buffered: true });

    new PerformanceObserver((list) => {
      const entries = list.getEntries() as Array<PerformanceEntry & { duration: number; interactionId?: number }>;
      const interactions = entries.filter((entry) => entry.interactionId);
      if (interactions.length) report({ name: "INP", value: Math.round(Math.max(...interactions.map((entry) => entry.duration))) });
    }).observe({ type: "event", buffered: true, durationThreshold: 40 } as PerformanceObserverInit);
  } catch {
    // Older browsers can ignore unsupported performance entry types.
  }
}
