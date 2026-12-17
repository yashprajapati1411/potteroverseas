import { brochure } from "@/lib/brochure";
import { site, query } from "@/lib/db";
import {
  PDFDocument,
  StandardFonts,
  rgb,
  type PDFPage,
  type PDFFont,
} from "pdf-lib";
import sharp from "sharp";
import { readFileSync } from "node:fs";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const data = await site();
  if (id === "catalogue") {
    return new Response(Buffer.from(await brochure(data)), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition":
          'attachment; filename="Potter-Overseas-Catalogue.pdf"',
        "Cache-Control": "public, max-age=300, stale-while-revalidate=600",
      },
    });
  }
  const { products, settings: s } = data;
  const single = products.find((p) => p.id === id);
  if (!single) return new Response(null, { status: 404 });
  const doc = await PDFDocument.create(),
    regular = await doc.embedFont(StandardFonts.Helvetica),
    bold = await doc.embedFont(StandardFonts.HelveticaBold),
    serif = await doc.embedFont(StandardFonts.TimesRoman);
  doc.setTitle(s.brand + " | " + (single?.name || "Food packaging catalogue"));
  doc.setAuthor(s.brand);
  const green = rgb(0.07, 0.23, 0.18),
    olive = rgb(0.32, 0.41, 0.25),
    paper = rgb(0.98, 0.97, 0.93),
    white = rgb(1, 1, 1);
  let page: PDFPage;
  function text(
    str: string,
    y: number,
    size = 11,
    x = 42,
    font: PDFFont = regular,
    color = green,
    width = 510,
  ) {
    const clean = str.replace(/[^\x20-\xff–—’“”]/g, " ");
    let sz = Math.min(
      size,
      (width * size) / Math.max(1, font.widthOfTextAtSize(clean, size)),
    );
    page.drawText(clean, { x, y, size: sz, font, color });
  }
  function start(title: string) {
    page = doc.addPage([595, 842]);
    page.drawRectangle({ x: 0, y: 0, width: 595, height: 842, color: paper });
    text(s.brand, 794, 19, 42, serif);
    text(
      "PRODUCT GUIDE    /    " + String(doc.getPageCount()).padStart(2, "0"),
      795,
      9,
      437,
      bold,
      olive,
      115,
    );
    text(title, 731, 34, 42, serif);
    page.drawLine({
      start: { x: 42, y: 68 },
      end: { x: 552, y: 68 },
      color: olive,
      thickness: 0.6,
    });
    text(
      "Collection illustrations only. Confirm specifications, availability and packing before ordering.",
      47,
      9,
    );
    text(
      [s.email, s.phone, process.env.SITE_URL]
        .filter(Boolean)
        .join("    /    "),
      28,
      9,
      42,
      bold,
    );
  }
  const cache = new Map<string, Awaited<ReturnType<typeof doc.embedJpg>>>();
  async function picture(
    path: string,
    x: number,
    y: number,
    w: number,
    h: number,
  ) {
    if (!cache.has(path)) {
      const bytes = path.startsWith("/api/")
        ? (
            await query("select bytes from assets where id=$1", [
              path.split("/").pop(),
            ])
          )[0]?.bytes
        : readFileSync("public" + path);
      if (!bytes) return;
      cache.set(
        path,
        await doc.embedJpg(
          await sharp(Buffer.from(bytes)).jpeg({ quality: 87 }).toBuffer(),
        ),
      );
    }
    const img = cache.get(path)!;
    const fit = img.scaleToFit(w, h);
    page.drawImage(img, {
      x: x + (w - fit.width) / 2,
      y: y + (h - fit.height) / 2,
      ...fit,
    });
  }
  start(single.name);
  await picture(single.images[0], 42, 496, 202, 202);
  text(single.category, 654, 21, 266, serif, olive, 286);
  let line = "",
    y = 622;
  for (const word of single.description.split(" ")) {
    if (regular.widthOfTextAtSize(line + word, 11) > 270) {
      text(line, y, 11, 266);
      y -= 16;
      line = "";
    }
    if (y < 510) break;
    line += word + " ";
  }
  if (y >= 510) text(line, y, 11, 266, regular, green, 275);
  y = 459;
  for (const [label, value] of Object.entries({
    ...single.specs,
    Applications: single.applications.join(", "),
    Variants: single.variants.join(", "),
  })) {
    if (!value) continue;
    if (y < 88) {
      start(single.name);
      y = 684;
    }
    text(label, y, 11, 42, bold, olive, 215);
    text(value, y, 11, 269, regular, green, 280);
    y -= 21;
  }
  return new Response(Buffer.from(await doc.save()), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="' + id + '.pdf"',
    },
  });
}
