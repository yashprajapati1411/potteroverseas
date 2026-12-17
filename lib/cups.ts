import type { Product } from "./schema";
export const styles = [
  {
    slug: "ripple-wall",
    key: "Ripple",
    name: "Ripple Wall",
    image: "/ripple-wall.webp",
    text: "A ridged outer wrap gives takeaway cups a textured grip.",
  },
  {
    slug: "single-wall",
    key: "Single Wall",
    name: "Single Wall",
    image: "/single-wall.webp",
    text: "Lightweight cups with a smooth, single layer of paper.",
  },
  {
    slug: "double-wall",
    key: "Double Wall",
    name: "Double Wall",
    image: "/double-wall.webp",
    text: "A second paper layer separates the drink from your hand.",
  },
] as const;
export type CupStyle = (typeof styles)[number];
export function availableStyles(products: Product[]) {
  return styles.filter((style) =>
    products.some(
      (p) => p.category === "Paper Cups" && p.specs["Cup style"] === style.key,
    ),
  );
}
export function cupHref(style: CupStyle) {
  return "/category/paper-cups?style=" + style.slug;
}
export function inCollection(p: Product, category?: string, style?: CupStyle) {
  if (category && p.category !== category) return false;
  if (category !== "Paper Cups") return true;
  if (style) return p.specs["Cup style"] === style.key;
  return true;
}
