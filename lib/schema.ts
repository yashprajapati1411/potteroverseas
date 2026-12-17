import { units, phonePattern } from "./catalogue";
export { units, statusList, phonePattern, links, matches } from "./catalogue";
import { z } from "zod";
const slug = z.string().regex(/^[a-z0-9][a-z0-9-]{0,150}$/),
  name = z.string().trim().min(1).max(250),
  line = z.string().trim().max(500);
const asset = z
  .string()
  .regex(/^\/(?:[a-z0-9-]+\.webp|api\/files\/[a-f0-9-]{36})$/);
export const product = z.object({
  id: slug,
  name,
  category: name,
  description: z.string().min(1).max(3000),
  published: z.boolean(),
  featured: z.boolean(),
  specs: z.record(name, name),
  applications: z.array(name),
  variants: z.array(name),
  images: z.array(asset).min(1),
  document: asset.or(z.literal("")),
  model: asset.or(z.literal("")),
  accessories: z.array(slug),
  source: line,
  verification: name,
});
export const category = z.object({
  id: slug,
  name,
  description: line,
  image: asset,
});
export const content = {
  faq: z.object({
    id: slug,
    question: name,
    answer: z.string().min(1).max(2000),
  }),
  article: z.object({
    id: slug,
    title: name,
    image: asset,
    body: z.string().min(1).max(15000),
  }),
  market: z.object({
    id: slug,
    country: name,
    region: name,
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
    confirmed: z.boolean(),
  }),
  certificate: z.object({
    id: slug,
    title: name,
    file: asset,
    expires: z.iso.date(),
  }),
  settings: z.object({
    id: z.literal("site"),
    brand: name,
    logo: asset.or(z.literal("")),
    forest: z.string().regex(/^#[0-9a-f]{6}$/i),
    heading: z.enum(["Editorial", "Manrope"]),
    address: line,
    email: z.email().or(z.literal("")),
    phone: line,
    whatsapp: z
      .string()
      .regex(/^\d{7,15}$/)
      .or(z.literal("")),
    social: z.record(name, z.url({ protocol: /^https$/ })),
    intro: z.string().max(1500),
    banner: line,
    hero: asset,
    headline: name,
    subheading: line,
    catalogue: asset.or(z.literal("")),
    seo: z.record(z.string(), z.object({ title: name, description: line })),
  }),
};
export type Product = z.infer<typeof product>;
export type Category = z.infer<typeof category>;
export type Settings = z.infer<typeof content.settings>;
export type Market = z.infer<typeof content.market>;
export type Site = {
  settings: Settings;
  products: Product[];
  categories: Category[];
  faq: z.infer<typeof content.faq>[];
  article: z.infer<typeof content.article>[];
  market: Market[];
  certificate: z.infer<typeof content.certificate>[];
};
const item = z.object({
  id: slug,
  variant: line,
  quantity: z.number().int().min(1).max(999999999),
  unit: z.enum(units),
  sample: z.boolean(),
  custom: line,
});
export type Item = z.infer<typeof item>;

export const inquiry = z
  .object({
    type: z.enum(["Quote", "Samples", "Contact", "Catalogue"]),
    name,
    company: name,
    email: z.email().max(254),
    country: name,
    phone: z
      .string()
      .trim()
      .max(32)
      .regex(
        new RegExp("^" + phonePattern + "$"),
        "Enter a contact number with 7 to 15 digits.",
      ),
    whatsapp: line,
    port: line,
    packaging: line,
    label: line,
    terms: line,
    date: z.iso.date().or(z.literal("")),
    message: z.string().trim().max(4000),
    items: z.array(item).max(100),
    website: z.literal(""),
  })
  .refine(
    (x) => x.items.length || x.message || x.type === "Catalogue",
    "Add a product or describe your requirements.",
  );
