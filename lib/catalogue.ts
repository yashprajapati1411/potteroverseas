import type { Product } from "./schema";
export type { Product, Category, Site, Item } from "./schema";
export const statusList = [
  "New",
  "Contacted",
  "Requirement Discussion",
  "Quotation Sent",
  "Sample Requested",
  "Negotiation",
  "Order Confirmed",
  "Closed",
  "Lost",
] as const;
export const units = ["Pieces", "Packs", "Cartons"] as const;
export const phonePattern = String.raw`(?=(?:[^0-9]*[0-9]){7,15}[^0-9]*$)\+?[0-9 \(\)\-]+`;
export const links: Record<string, string> = {
  "/": "Home",
  "/about": "About Us",
  "/products": "Products",
  "/sustainability": "Sustainability",
  "/global-trade": "Global Trade",
  "/quality": "Quality & Certifications",
  "/contact": "Contact Us",
  "/industries": "Industries We Serve",
  "/quote": "Request a Quote",
  "/samples": "Request Samples",
  "/catalogue": "Download Catalogue",
  "/resources": "Resources",
  "/faq": "Frequently Asked Questions",
  "/privacy": "Privacy Policy",
  "/terms": "Terms & Conditions",
  "/sitemap": "Sitemap",
};
export function matches(p: Product, q: string) {
  const norm = (s: string) =>
    s
      .toLowerCase()
      .replace(/(\d+)\s*-?\s*(?:cp\b|compartments?\b)/g, "$1cp")
      .replace(/[×x\-"\s]/g, "");
  return norm(
    [
      p.name,
      p.category,
      ...Object.values(p.specs),
      ...p.applications,
      ...p.variants,
      p.id,
      p.id.startsWith("rectangle-container")
        ? p.id.endsWith("lid-2")
          ? "16 oz container lid"
          : "16 oz container"
        : "",
    ].join(" "),
  ).includes(norm(q));
}
