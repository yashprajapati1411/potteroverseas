import { productName } from "@/lib/buyer-guide";
import { site } from "@/lib/db";
import { origin, descriptions } from "@/lib/seo";
import { availableStyles, cupHref } from "@/lib/cups";
export const dynamic = "force-dynamic";
export async function GET() {
  const { settings, products, categories, article } = await site();
  const link = (title: string, path: string) =>
    "- [" + title + "](" + origin + path + ")";
  const lines = [
    "# " + settings.brand,
    "",
    "> " + descriptions["/"],
    "",
    "## Buyer information",
    link("Product directory", "/products"),
    link("Product catalogue", "/catalogue"),
    link("Global trade", "/global-trade"),
    link("Quality and documentation", "/quality"),
    link("Materials", "/sustainability"),
    link("Frequently asked questions", "/faq"),
    "",
    "## Collections",
    ...categories.map((c) => link(c.name, "/category/" + c.id)),
    ...availableStyles(products).map((c) =>
      link(c.name + " Paper Cups", cupHref(c)),
    ),
    "",
    "## Buying guides",
    ...article.map((a) => link(a.title, "/resources/" + a.id)),
    "",
    "## Enquiries",
    link("Request a quotation", "/quote"),
    link("Request samples", "/samples"),
    link("Contact Potter Overseas", "/contact"),
    [settings.address, settings.email, settings.phone]
      .filter(Boolean)
      .join(" | "),
    "",
    "Confirm product specifications, minimum quantities, lead times and freight with the team. Illustrations do not establish availability or certification.",
    "",
    ...categories.flatMap((c) => [
      "## " + c.name,
      ...products
        .filter((p) => p.category === c.name)
        .map((p) => link(productName(p), "/products/" + p.id)),
      "",
    ]),
    "## Optional",
    link("All published URLs", "/sitemap.xml"),
    "",
  ];
  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
