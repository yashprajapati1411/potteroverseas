import { site } from "@/lib/db";
import { origin, publicUrls } from "@/lib/seo";
export const dynamic = "force-dynamic";
export default async function sitemap() {
  let data = await site();
  const images = new Map(
    data.products.map((p) => [
      "/products/" + p.id,
      p.images.map((image) => origin + image),
    ]),
  );
  return publicUrls(data).map((path) => ({
    url: origin + path,
    images: images.get(path),
  }));
}
