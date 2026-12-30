import type { Site } from "./schema";
import { links } from "./schema";
import { availableStyles, cupHref } from "./cups";
const siteUrl = new URL(process.env.SITE_URL || "https://potteroverseas.com");
if (!["localhost", "127.0.0.1", "[::1]"].includes(siteUrl.hostname))
  siteUrl.protocol = "https:";
export const origin = siteUrl.origin;
export const descriptions: Record<string, string> = {
  "/resources/fibre-to-tableware":
    "Bagasse is the fibre left after sugarcane is pressed for juice. Learn how it becomes moulded tableware and what to check in a sample.",
  "/resources/plan-a-shipment":
    "Prepare an itemised request for a bulk food packaging quote. Include carton counts, the delivery point, timing and document requirements.",
  "/resources/sample-checklist":
    "Test takeaway packaging with real portions before a bulk order. Check the lid, seams, stacking and compartments after a typical delivery.",
  "/privacy":
    "Learn how Potter Overseas uses enquiry details, manages cookies and analytics, and handles requests to update or delete your information.",
  "/terms":
    "Review the conditions for using the Potter Overseas catalogue, requesting samples and confirming specifications and wholesale orders.",
  "/sitemap":
    "Find every Potter Overseas packaging collection, product specification, buying guide and enquiry form in one place.",
  "/": "Potter Overseas exports sugarcane bagasse tableware and paper cups from Ahmedabad, Gujarat, India. Compare carton sizes and request samples or a bulk quote.",
  "/about":
    "Meet Potter Overseas, an Ahmedabad merchant exporter connecting foodservice buyers with paper cups and moulded sugarcane tableware from India.",
  "/products":
    "Compare sizes, materials, carton packing and specifications for paper cups, bagasse tableware, trays and takeaway containers. Build a multi-item quote.",
  "/quote":
    "Get a bulk packaging quote from India. Choose products and quantities and share a delivery city or port for your order.",
  "/contact":
    "Contact Potter Overseas in Ahmedabad, Gujarat, for paper cup and tableware samples, wholesale pricing and export enquiries.",
  "/global-trade":
    "Source bagasse plates, meal trays and clamshell boxes from Ahmedabad, Gujarat. Check export packing, sample requirements and what to send for a freight quote.",
  "/sustainability":
    "See how sugarcane fibre becomes bagasse plates. Learn which materials, coatings and local disposal options to consider for food packaging.",
  "/category/paper-cups":
    "Compare single wall, double wall and ripple paper cups from India by capacity, board GSM, rim diameter and height. Request samples for lid testing.",
  "/category/clamshells":
    "Buy bagasse clamshell boxes in bulk from India. Compare plain and three-compartment takeaway boxes by size, piece weight and carton quantity.",
  "/category/plates":
    "Compare round, oval and compartment sugarcane bagasse plates for catering. Check weight and pieces per carton before requesting export pricing from India.",
  "/category/meal-trays":
    "Choose compartment bagasse meal trays for school meals, catering or takeaway. Check tray dimensions, packing and lid options for bulk orders from India.",
  "/quality":
    "Check sample requirements, packaging specifications and documentation with Potter Overseas before confirming a bulk order.",
  "/samples":
    "Request samples of paper cups, plates and food packaging for size, fit and handling trials before placing a bulk order.",
  "/resources":
    "Read practical buying guides on sugarcane fibre, packaging specifications and ordering food containers in bulk.",
  "/faq":
    "Find answers about order minimums, samples, mixed shipments and selecting food packaging for bulk supply.",
  "/catalogue":
    "Download the Potter Overseas product catalogue with paper cup and bagasse food packaging specifications.",
  "/industries":
    "Browse packaging for cafés, food distributors, catering and takeaway operations in India and worldwide.",
};
export function publicUrls(data: Site) {
  return [
    ...Object.keys(links),
    ...data.categories.map((c) => "/category/" + c.id),
    ...availableStyles(data.products).map(cupHref),
    ...data.products.map((p) => "/products/" + p.id),
    ...data.article.map((a) => "/resources/" + a.id),
  ];
}
