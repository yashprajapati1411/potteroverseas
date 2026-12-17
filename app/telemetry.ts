export function preference() {
  try {
    const choice = localStorage.getItem("po-consent");
    return choice === "yes" || choice === "no" ? choice : "";
  } catch {
    return "";
  }
}

export function report(event: string) {
  if (location.pathname.startsWith("/admin")) return;
  // Record the page group only, never the query, form values, user IDs or exception text.
  const page = location.pathname.split("/")[1] || "home";
  void fetch("/api/metrics", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "omit",
    referrerPolicy: "no-referrer",
    keepalive: true,
    body: JSON.stringify({ event, page, consent: preference() === "yes" }),
  }).catch(() => {});
}

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function track(event: string) {
  if (preference() !== "yes" || location.pathname.startsWith("/admin")) return;
  report(event);
  const params = {
    page_location: location.origin + location.pathname,
    page_referrer: "",
  };
  if (window.gtag) window.gtag("event", event, params);
  else window.dataLayer?.push({ event, ...params });
}
