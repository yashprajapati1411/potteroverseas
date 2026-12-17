import {
  PDFDocument,
  PDFName,
  PDFString,
  StandardFonts,
  rgb,
  type PDFPage,
  type PDFFont,
  type PDFImage,
} from "pdf-lib";
import { readFileSync } from "node:fs";
import sharp from "sharp";
import type { Product, Site } from "./schema";
import { origin } from "./seo";
import { query } from "./db";

type Spread = {
  collection: string;
  title: string;
  intro: string;
  image: string;
  products: Product[];
  number: number;
};

// Group published items by the buying decision, with a fallback for new categories.
function catalogueSections(data: Site) {
  const sections: Spread[] = [];
  for (const [index, c] of data.categories.entries()) {
    let remaining = data.products
      .filter((p) => p.category === c.name)
      .sort((a, b) => a.name.localeCompare(b.name, "en", { numeric: true }));
    function add(
      title: string,
      intro: string,
      image: string,
      match: (p: Product) => boolean = () => true,
    ) {
      const list = remaining.filter(match);
      remaining = remaining.filter((p) => !match(p));
      const count = Math.ceil(list.length / 7);
      const size = Math.ceil(list.length / count);
      for (let i = 0; i < list.length; i += size) {
        const products = list.slice(i, i + size);
        sections.push({
          number: index + 1,
          collection: c.name,
          title,
          intro,
          image:
            products.find((p) => p.images[0] === image)?.images[0] ||
            products[0].images[0],
          products,
        });
      }
    }
    switch (c.id) {
      case "plates":
        add(
          "Round plates",
          "Choose a smaller plate for tastings or dessert and a wider rim for a full dinner service.",
          "/plate.webp",
          (p) => p.specs.Shape === "Round" && !p.specs.Compartments,
        );
        add(
          "Divided & oval",
          "Separate sides on a divided plate or give a plated entrée more room on an oval one.",
          "/divided.webp",
        );
        break;
      case "bowls":
        add(
          "Bowls",
          "From a scoop of sorbet to a generous salad, compare the volume of each bowl with your usual serving.",
          "/bowl.webp",
        );
        break;
      case "food-containers":
        add(
          "Food containers",
          "Pair a base with the right lid for pickup. A divided base keeps sides apart on the way home.",
          "/container-three.webp",
        );
        break;
      case "pet-dome-lids":
        add(
          "PET dome lids",
          "A clear dome leaves space above the food. Check the rim against the exact container before ordering.",
          "/lid-three.webp",
        );
        break;
      case "meal-trays":
        add(
          "Meal trays",
          "Plan a menu around the number of portions. Compare three to eight sections and a separate lid for the five-section tray.",
          "/meal.webp",
        );
        break;
      case "meat-trays":
        add(
          "Meat trays",
          "Two finishes share the same footprint. Test the tray with your wrapping equipment and chilled display setup.",
          "/meat.webp",
        );
        break;
      case "clamshells":
        add(
          "Single section",
          "A hinged lid and an open base leave room for a burger, a sandwich or a larger takeaway meal.",
          "/box.webp",
          (p) =>
            !p.specs.Compartments &&
            (p.specs.Shape === "Square" ||
              ["clamshell-medium", "clamshell-large"].includes(p.id)),
        );
        add(
          "Lunch boxes",
          "Choose two or three compartments for a main course with sides. Longer formats suit rolls and wraps.",
          "/clamshell-three.webp",
        );
        break;
      case "paper-cups":
        add(
          "Drinks & desserts",
          "Compare single-wall paper weights and capacities for your drinks menu. Shorter ice cream cups are listed alongside the drink cups.",
          "/single-wall.webp",
          (p) => ["Single Wall", "Ice Cream"].includes(p.specs["Cup style"]),
        );
        add(
          "Double wall",
          "A second paper layer separates the drink from the hand. Check the rim size against your preferred lid.",
          "/double-wall.webp",
          (p) => p.specs["Cup style"] === "Double Wall",
        );
        add(
          "Ripple wall",
          "A ridged outer wrap gives the cup a textured grip. Compare the colours and paper weights for each size.",
          "/kraft.webp",
          (p) => p.specs["Cup style"] === "Ripple",
        );
        break;
      case "cutlery":
        add(
          "Paper cutlery",
          "Choose individual utensils for the counter or a pouch with a spoon, fork, knife and tissue for takeaway orders.",
          "/kit.webp",
        );
        break;
      case "pla-straws":
        add(
          "Straight straws",
          "Choose the bore to suit your drink, from a narrow straw for juice to a wider one for thick shakes.",
          "/straw.webp",
          (p) => p.specs.Shape === "Straight" && !p.id.includes("wrapped"),
        );
        add(
          "Paper wrapped",
          "An individual paper sleeve keeps each straw covered until service. Compare diameters for your cup lids.",
          "/wrapped.webp",
          (p) => p.id.includes("wrapped"),
        );
        add(
          "Shaped straws",
          "Compare I-shaped and U-shaped formats for drink cartons. Check the folded length against the space on your pack.",
          "/u-straw.webp",
        );
        break;
    }
    if (remaining.length) add(c.name, c.description, c.image);
  }
  return sections;
}

const paper = rgb(0.993, 0.977, 0.949),
  ink = rgb(0.18, 0.102, 0.074),
  rust = rgb(0.57, 0.255, 0.167),
  sage = rgb(0.213, 0.26, 0.177),
  sand = rgb(0.94, 0.89, 0.815),
  peach = rgb(0.984, 0.785, 0.594),
  muted = rgb(0.4, 0.319, 0.266),
  rule = rgb(0.815, 0.74, 0.656);
const num = (i: number) => String(i).padStart(2, "0");
const clean = (s: string) =>
  s.replace(/[–—]/g, "-").replace(/[^\x20-\xff‘’“”]/g, " ");
const W = 595,
  H = 842;

export async function brochure(data: Site) {
  const { settings: s } = data,
    sections = catalogueSections(data);
  const doc = await PDFDocument.create();
  doc.setTitle(s.brand + " | Food packaging collection");
  doc.setAuthor(s.brand);
  doc.setSubject(
    "Wholesale foodservice packaging, formats and carton quantities",
  );
  const [body, bold, serif, italic] = await Promise.all(
    [
      StandardFonts.Helvetica,
      StandardFonts.HelveticaBold,
      StandardFonts.TimesRoman,
      StandardFonts.TimesRomanItalic,
    ].map((f) => doc.embedFont(f)),
  );
  const pages = Array.from({ length: 4 + sections.length }, () =>
    doc.addPage([W, H]),
  );
  let page: PDFPage = pages[0];
  function rect(x: number, y: number, w: number, h: number, color = paper) {
    page.drawRectangle({ x, y: H - y - h, width: w, height: h, color });
  }
  function line(
    x: number,
    y: number,
    to: number,
    color = rule,
    thickness = 0.55,
  ) {
    page.drawLine({
      start: { x, y: H - y },
      end: { x: to, y: H - y },
      color,
      thickness,
    });
  }
  function type(
    value: string,
    x: number,
    y: number,
    size: number,
    font: PDFFont = body,
    color = ink,
    width = 510,
    align: "left" | "center" | "right" = "left",
  ) {
    const text = clean(value);
    const fit = Math.min(
      size,
      (size * width) / Math.max(1, font.widthOfTextAtSize(text, size)),
    );
    const length = font.widthOfTextAtSize(text, fit);
    page.drawText(text, {
      x: x - (align === "center" ? length / 2 : align === "right" ? length : 0),
      y: H - y,
      size: fit,
      font,
      color,
    });
  }
  function wrap(text: string, font: PDFFont, size: number, width: number) {
    const result: string[] = [];
    let current = "";
    for (const word of clean(text).split(/\s+/)) {
      const next = current ? current + " " + word : word;
      if (current && font.widthOfTextAtSize(next, size) > width) {
        result.push(current);
        current = word;
      } else current = next;
    }
    if (current) result.push(current);
    return result;
  }
  function paragraph(
    text: string,
    x: number,
    y: number,
    width: number,
    size = 11.5,
    color = ink,
    limit = 5,
    leading = 16,
  ) {
    const lines = wrap(text, body, size, width);
    lines
      .slice(0, limit)
      .forEach((l, i) =>
        type(
          i === limit - 1 ? lines.slice(i).join(" ") : l,
          x,
          y + leading * i,
          size,
          body,
          color,
          width,
        ),
      );
  }
  function link(
    dest: string | PDFPage,
    x: number,
    y: number,
    w: number,
    h: number,
  ) {
    const action =
      typeof dest === "string"
        ? { A: { S: "URI", URI: PDFString.of(dest) } }
        : { Dest: [dest.ref, PDFName.of("Fit")] };
    const entry = doc.context.obj({
      Type: "Annot",
      Subtype: "Link",
      Rect: [x, H - y - h, x + w, H - y],
      Border: [0, 0, 0],
      ...action,
    });
    page.node.addAnnot(doc.context.register(entry));
  }
  const cache = new Map<string, PDFImage>();
  async function picture(
    path: string,
    x: number,
    y: number,
    w: number,
    h: number,
  ) {
    const key =
      path + "@" + (w === h ? (w < 90 ? "thumb" : "square") : w + "/" + h);
    let img = cache.get(key);
    if (!img) {
      const bytes = path.startsWith("/api/files/")
        ? (
            await query("select bytes from assets where id=$1", [
              path.split("/").pop(),
            ])
          )[0]?.bytes
        : readFileSync("public" + path);
      if (!bytes) return;
      const px = w === h ? (w < 90 ? 192 : 630) : Math.round(w * 2);
      const buf = await sharp(Buffer.from(bytes))
        .resize(px, Math.round((px * h) / w), {
          fit: "cover",
          withoutEnlargement: false,
        })
        .flatten({ background: "#f3e5d3" })
        .jpeg({ quality: 86 })
        .toBuffer();
      img = await doc.embedJpg(buf);
      cache.set(key, img);
    }
    page.drawImage(img, { x, y: H - y - h, width: w, height: h });
  }
  const logoPaths = [
    ...readFileSync("public/mark.svg", "utf8").matchAll(/<path d="([^"]+)"/g),
  ].map((m) => m[1]);
  function mark(x: number, y: number, width: number, color = rust) {
    for (const path of logoPaths)
      page.drawSvgPath(path, { x, y: H - y, scale: width / 58, color });
  }
  function footer(n: number) {
    line(36, 791, 559);
    mark(36, 803, 18);
    type(s.brand, 60, 816, 11, bold, ink, 184);
    type("COLLECTION INDEX", W / 2, 816, 8, bold, rust, 154, "center");
    link(pages[1], 225, 796, 145, 36);
    type(
      num(n) + "    /    " + num(pages.length),
      559,
      816,
      9,
      bold,
      muted,
      100,
      "right",
    );
  }

  // Cover
  await picture("/brochure.webp", 0, 0, W, H);
  mark(W / 2 - 18, 46, 36, peach);
  type(s.brand, W / 2, 107, 24, serif, paper, 460, "center");
  line(W / 2 - 23, 145, W / 2 + 23, peach, 1);
  type("Food packaging", W / 2, 225, 76, serif, paper, 510, "center");
  type("collection", W / 2, 296, 83, italic, peach, 500, "center");
  type(
    "T A B L E W A R E      /      T A K E A W A Y      /      D R I N K W A R E",
    W / 2,
    344,
    9,
    bold,
    paper,
    500,
    "center",
  );
  link(pages[1], 0, 0, W, H);

  // Interactive directory
  page = pages[1];
  rect(0, 0, W, H);
  await picture("/hero.webp", 0, 0, W, 311);
  type("P O T T E R    /    O V E R S E A S", 36, 62, 8, bold, rust);
  type("The", 34, 139, 52, serif);
  type("collections", 34, 189, 54, italic, ink, 253);
  type(
    data.products.length +
      " products   /   " +
      data.categories.length +
      " collections",
    38,
    237,
    11,
    body,
    ink,
  );
  type("SELECT A COLLECTION", 36, 352, 9, bold, rust);
  type("PAGE", 559, 352, 9, bold, rust, 60, "right");
  const step = 395 / Math.max(1, data.categories.length);
  for (const [i, c] of data.categories.entries()) {
    const offset = sections.findIndex((p) => p.collection === c.name);
    if (offset < 0) continue;
    const y = 368 + step * i;
    line(36, y, 559);
    type(num(i + 1), 36, y + step * 0.66, Math.min(11, step * 0.4), bold, rust);
    type(
      c.name,
      84,
      y + step * 0.7,
      Math.min(21, step * 0.58),
      serif,
      ink,
      288,
    );
    const count = data.products.filter((p) => p.category === c.name).length;
    type(
      count + (count === 1 ? " product" : " products"),
      460,
      y + step * 0.65,
      10,
      body,
      muted,
      75,
      "right",
    );
    type(num(offset + 4), 559, y + step * 0.67, 13, bold, ink, 60, "right");
    link(pages[offset + 3], 36, y, 523, step);
  }
  footer(2);

  // Materials story
  page = pages[2];
  rect(0, 0, W, H);
  await picture("/cane.webp", 0, 0, W, 246);
  rect(0, 246, W, 230, sage);
  type("M A T E R I A L S", 36, 289, 9, bold, peach);
  type("From field", 34, 352, 51, serif, paper, 253);
  type("to table.", 34, 404, 57, italic, peach, 240);
  paragraph(
    "After sugarcane is pressed for juice, the remaining fibre is called bagasse. It can be pulped and moulded into a plate, a deep bowl or a tray with separate compartments.",
    315,
    322,
    239,
    12,
    paper,
    8,
    18,
  );
  await picture("/fibre.webp", 0, 476, 275, 276);
  type("Choosing a format", 311, 538, 28, serif, ink, 245);
  paragraph(
    "Start with a typical serving. Check the portion size, close the lid and test the pack over the full delivery time.",
    313,
    580,
    235,
    11.5,
    muted,
    6,
    17,
  );
  paragraph(
    "Ask about coatings, lid materials and disposal options in your market before confirming a bulk order.",
    313,
    670,
    235,
    11.5,
    muted,
    6,
    17,
  );
  footer(3);

  for (const [i, section] of sections.entries()) {
    page = pages[i + 3];
    rect(0, 0, W, H);
    const { products, collection, title, number, intro } = section;
    const color = [rust, sage, ink, sand][i % 4];
    const dark = color !== sand;
    const text = dark ? paper : ink,
      accent = dark ? peach : rust;
    const left = i % 2 === 0;
    const x = left ? 36 : 313;
    const side = 279;
    rect(0, 0, W, side, color);
    await picture(section.image, left ? W - side : 0, 0, side, side);
    type(
      num(number) + "     /     " + collection.toUpperCase(),
      x,
      48,
      9,
      bold,
      accent,
      240,
    );
    line(x, 68, x + 41, accent, 1);
    type(title, x - 1, 132, 43, serif, text, 246);
    paragraph(intro, x, 172, 241, 11.5, text, 5, 16);
    const material = [
      ...new Set(products.map((p) => p.specs.Material).filter(Boolean)),
    ].join(" / ");
    type(material.toUpperCase(), 36, 315, 10, bold, rust, 248);
    type(
      "Select a product for full specifications",
      559,
      315,
      11,
      italic,
      muted,
      245,
      "right",
    );
    type("PRODUCT", 36, 349, 8.5, bold, muted);
    type("PCS / PACK", 468, 349, 8.5, bold, muted, 64, "right");
    type("PCS / CARTON", 559, 349, 8.5, bold, muted, 80, "right");
    const rowHeight = Math.min(126, 397 / products.length);
    for (const [n, p] of products.entries()) {
      const y = 361 + n * rowHeight,
        mid = y + rowHeight / 2;
      line(36, y, 559);
      const thumb = Math.min(rowHeight - 12, 72);
      await picture(p.images[0], 36, mid - thumb / 2, thumb, thumb);
      const start = 36 + thumb + 15,
        width = 396 - start;
      const sp = p.specs;
      const name = wrap(p.name, bold, 11.4, width);
      // Keep a short grade or colour qualifier together on a second line.
      if (name.length === 2 && name[1].length < 11) {
        const split = p.name.lastIndexOf(" (");
        if (
          split > 0 &&
          bold.widthOfTextAtSize(clean(p.name.slice(0, split)), 11.4) <= width
        ) {
          name.splice(0, 2, p.name.slice(0, split), p.name.slice(split + 1));
        }
      }
      const info =
        [
          sp.Dimensions || sp["Top / base / height"],
          sp.Capacity?.split(" / ")
            .filter((v) => !p.name.includes(v))
            .join(" / "),
          sp.Weight,
          p.variants.join(" / "),
        ]
          .filter(Boolean)
          .join("   ·   ") || sp.Material;
      const rows = Math.min(2, name.length);
      const top = mid - (rows === 2 ? 10 : 3);
      type(name[0] || p.name, start, top, 11.4, bold, ink, width);
      if (rows === 2)
        type(name.slice(1).join(" "), start, top + 13, 11.4, bold, ink, width);
      type(info, start, top + rows * 13 + 2, 10, body, muted, width);
      for (const [k, end] of [
        ["Pieces per pack", 468],
        ["Pieces per carton", 559],
      ] as const) {
        const value = sp[k];
        type(
          value && /^\d+$/.test(value)
            ? Number(value).toLocaleString("en-US")
            : value || "-",
          end,
          mid + 4,
          12,
          body,
          ink,
          67,
          "right",
        );
      }
      link(origin + "/products/" + p.id, 36, y, 523, rowHeight);
    }
    const end = 361 + products.length * rowHeight;
    line(36, end, 559);
    if (end < 680 && collection === "Meat Trays") {
      type("Sample check", 36, end + 47, 24, italic, rust);
      paragraph(
        "Ask for both finishes to compare how they hold up with your product, storage temperature and display time.",
        208,
        end + 37,
        338,
        11,
        muted,
      );
    }
    type(
      collection === "Paper Cups"
        ? "Cup dimensions show top diameter × base diameter × height."
        : "Illustrations show product formats. Confirm exact specifications with a sample.",
      36,
      778,
      9,
      body,
      muted,
      518,
    );
    footer(i + 4);
  }
  // Back cover
  page = pages.at(-1)!;
  rect(0, 0, W, H, ink);
  await picture("/coffee-bar.webp", 0, 0, W, 290);
  mark(35, 320, 29, peach);
  type(s.brand, 76, 342, 19, serif, paper, 462);
  type("Request a", 34, 424, 59, serif, paper);
  type("quotation.", 34, 486, 65, italic, peach);
  paragraph(
    "Send us the products, quantities and delivery city or port you have in mind. Include your contact number and any sample or packaging requirements.",
    37,
    539,
    437,
    13,
    paper,
    5,
    19,
  );
  rect(36, 619, 177, 42, peach);
  type("REQUEST A QUOTE", 52, 645, 10, bold, ink);
  line(180, 641, 195, ink, 1.2);
  for (const dy of [-5, 5])
    page.drawLine({
      start: { x: 190, y: H - 641 + dy },
      end: { x: 195, y: H - 641 },
      thickness: 1.2,
      color: ink,
    });
  link(origin + "/quote", 36, 619, 177, 42);
  type("Request samples", 246, 646, 16, italic, paper);
  line(246, 652, 355, peach);
  link(origin + "/samples", 239, 619, 140, 42);
  line(36, 703, 559, muted);
  const email = s.email || "contact@potteroverseas.com";
  type(email, 36, 743, 15, body, paper, 306);
  link("mailto:" + email, 36, 723, 312, 30);
  const display = origin.replace(/^https?:\/\//, "");
  type(display, 36, 772, 12, body, peach, 285);
  link(origin, 36, 755, 295, 26);
  const phones = s.phone
    .split(/[,/\n]+/)
    .map((v) => v.trim())
    .filter(Boolean);
  phones.slice(0, 2).forEach((phone, i) => {
    const normalized = /^\d{10}$/.test(phone)
      ? "+91 " + phone.slice(0, 5) + " " + phone.slice(5)
      : phone;
    type(normalized, 559, 743 + 26 * i, 14, body, paper, 195, "right");
    link(
      "tel:" + normalized.replace(/[^+0-9]/g, ""),
      370,
      725 + i * 26,
      190,
      24,
    );
  });
  type(s.address, 36, 810, 10, body, peach, 520);
  return doc.save();
}
