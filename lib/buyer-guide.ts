import type { Product, Site } from "./schema";
import type { CupStyle } from "./cups";

export const pageTitles: Record<string, string> = {
  "/": "Bagasse Tableware & Paper Cup Exporter from India",
  "/about": "Tableware Exporter in Ahmedabad, Gujarat",
  "/products": "Disposable Tableware Supplier in India",
  "/category/clamshells": "Bagasse Clamshell Box Supplier & Exporter in India",
  "/category/paper-cups": "Paper Cup Exporter from India",
  "/category/plates": "Sugarcane Bagasse Plates Supplier in India",
  "/category/meal-trays": "Bagasse Meal Trays for Bulk Supply from India",
  "/sustainability": "Sugarcane Bagasse Packaging & Disposal",
  "/quality": "Food Packaging Samples & Quality Documents",
  "/global-trade": "Bagasse Tableware Exporter in Ahmedabad, Gujarat",
  "/industries": "Foodservice Packaging by Industry",
  "/contact": "Contact Our Packaging Team in Ahmedabad",
  "/quote": "Request a Bulk Packaging Quote",
  "/samples": "Request Paper Cup & Bagasse Samples",
  "/catalogue": "Food Packaging Catalogue PDF",
  "/resources": "Food Packaging Buying Guides",
  "/faq": "Bulk Packaging Orders, Samples & Shipping FAQ",
  "/resources/fibre-to-tableware": "What Is Sugarcane Bagasse Tableware?",
  "/resources/sample-checklist": "How to Test Takeaway Packaging Samples",
  "/resources/plan-a-shipment": "How to Request a Bulk Packaging Quote",
};

type Guide = {
  heading: string;
  question: string;
  answer: string;
  related: string;
};
function guide(
  heading: string,
  question: string,
  answer: string,
  related: string,
): Guide {
  return { heading, question, answer, related };
}
const guides: Record<string, Guide> = {
  plates: guide(
    "Wholesale Sugarcane Bagasse Plates",
    "Which bagasse plate should I choose for a catered meal?",
    "Use a plain round plate for a single serving, an oval plate for longer portions or a divided plate to keep sides separate. Compare the three- and four-compartment options with a filled sample.",
    "/category/meal-trays",
  ),
  bowls: guide(
    "Sugarcane Bagasse Bowls",
    "What sizes of bagasse bowls can I order in bulk?",
    "The range runs from 6 oz to 32 oz. Choose by the portion you serve, then check the bowl’s height and rim against your serving or delivery setup.",
    "/resources/sample-checklist",
  ),
  "food-containers": guide(
    "Bagasse Food Containers",
    "Do bagasse food containers come with lids?",
    "The 500 ml range lists a base and a lidded option separately. Confirm which components are included in your quote and check the rim and compartment layout on a sample.",
    "/category/pet-dome-lids",
  ),
  "pet-dome-lids": guide(
    "Clear PET Dome Lids",
    "Which PET dome lid fits a divided food container?",
    "For a 9 × 9 divided base, start with the 9 × 9 three-compartment PET dome lid. Check the rim and clearance with food inside before ordering cartons.",
    "/category/food-containers",
  ),
  "meal-trays": guide(
    "Compartment Bagasse Meal Trays",
    "How many compartments do bagasse meal trays have?",
    "The catalogue includes three-, four-, five-, six- and eight-compartment trays. The school meal tray has five sections, and a separate lid is listed for the standard five-compartment tray.",
    "/category/plates",
  ),
  "meat-trays": guide(
    "Bagasse Meat Trays",
    "What is the difference between the two meat trays?",
    "One 10 × 6 tray has a PBAT laminate and the other is unlaminated. Compare both finishes under your wrapping and display conditions.",
    "/resources/sample-checklist",
  ),
  clamshells: guide(
    "Bagasse Clamshell Boxes for Takeaway",
    "Which bagasse clamshell boxes have three compartments?",
    "The 8 × 8 and 9 × 9 hinged boxes each come in a three-compartment version. Choose the divided base for a main dish with two sides or the plain base for one larger portion.",
    "/category/meal-trays",
  ),
  "paper-cups": guide(
    "Wholesale Paper Cups from India",
    "What is the difference between single wall, double wall and ripple wall paper cups?",
    "Single wall cups use one paper layer, double wall cups add a second layer, and ripple wall cups have a textured outer wrap. Compare rim diameters as well as capacity when choosing lids.",
    "/category/paper-cups?style=double-wall",
  ),
  "single-wall": guide(
    "Single Wall Paper Cups",
    "How do I choose a single wall paper cup size?",
    "Match the listed millilitres to your drink recipe, then compare the top diameter with your lid. Two cups with the same capacity can use different paper weights.",
    "/category/paper-cups?style=double-wall",
  ),
  "double-wall": guide(
    "Double Wall Paper Cups",
    "How does a double wall cup differ from a ripple wall cup?",
    "A double wall cup has a second paper layer between the drink and your hand. A ripple wall cup has ridges on its outer wrap for grip.",
    "/category/paper-cups?style=ripple-wall",
  ),
  "ripple-wall": guide(
    "Ripple Wall Paper Cups",
    "Which ripple wall paper cups come in brown or black?",
    "The 8 oz (250 ml) ripple wall cup is listed in both brown and black. Check the top diameter before matching either cup to an existing lid.",
    "/category/paper-cups?style=single-wall",
  ),
  cutlery: guide(
    "Paper Cutlery & Utensil Kits",
    "What is included in a paper cutlery kit?",
    "The pouch includes a paper spoon, fork, knife and tissue. Individual utensils and a shorter ice cream spoon are available separately.",
    "/category/pla-straws",
  ),
  "pla-straws": guide(
    "PLA Drinking Straws",
    "Which PLA straws are available with paper wrapping?",
    "Paper-wrapped straight straws come in 6, 8, 10 and 12 mm diameters. For drink cartons, compare the lengths of the I-shaped and U-shaped options.",
    "/category/paper-cups",
  ),
  "/products": guide(
    "Disposable Tableware & Food Packaging",
    "How do I compare packaging for a bulk order?",
    "Select up to three products to compare dimensions, materials and carton counts. Add the sizes you need to one enquiry and enter the quantity for each item.",
    "/resources/plan-a-shipment",
  ),
  "/about": guide(
    "About Potter Overseas",
    "Where is Potter Overseas based?",
    "Potter Overseas is a merchant exporter in Ahmedabad, Gujarat, India. The team connects foodservice buyers with suppliers of paper cups, sugarcane bagasse tableware and takeaway packaging.",
    "/global-trade",
  ),
  "/global-trade": guide(
    "Bagasse Tableware Exports from Ahmedabad, Gujarat",
    "What details are needed for an export quotation?",
    "Send the product, quantity, destination country and named port or delivery city. Include the preferred trade term, target date and documentation requirements so the team can check the route and freight.",
    "/resources/plan-a-shipment",
  ),
  "/quality": guide(
    "Packaging Quality & Documentation",
    "How can I check food packaging documentation before ordering?",
    "Request the current documentation for the exact item, material and destination. Check that it covers the food type and conditions you intend to use, including any coating or separate lid.",
    "/samples",
  ),
  "/industries": guide(
    "Foodservice Packaging by Industry",
    "Which packaging formats work for delivery and catering?",
    "Start with a hinged box for a takeaway meal or a compartment tray for a catered menu. Test the actual portions, stack height and delivery time before deciding on a carton quantity.",
    "/category/clamshells",
  ),
  "/sustainability": guide(
    "Sugarcane Bagasse Packaging",
    "Can every part of a bagasse food container go in the same bin?",
    "Check the base, liner and lid separately against local disposal rules. A bagasse base may be paired with a PET lid, and coatings can change which facilities will accept it.",
    "/resources/fibre-to-tableware",
  ),
  "/resources": guide(
    "Food Packaging Buying Guides",
    "What should I check before buying packaging in bulk?",
    "Compare the material and dimensions, test a filled sample, then work out the number of cartons for your order. Include the destination and delivery date when requesting a quote.",
    "/samples",
  ),
  "/samples": guide(
    "Request Packaging Samples",
    "What should I include in my sample request?",
    "List the sizes and finishes you want to test and your delivery country. Include the food or drink you serve so the team can discuss sample availability and freight.",
    "/resources/sample-checklist",
  ),
  "/quote": guide(
    "Request a Bulk Packaging Quote",
    "Can I request a quote for several packaging products?",
    "Yes. Add each size and quantity to your enquiry, then enter your contact number and destination so the team can check packing and freight.",
    "/products",
  ),
  "/catalogue": guide(
    "Food Packaging Catalogue",
    "What does the downloadable packaging catalogue include?",
    "The PDF groups products by collection and lists pack and carton counts. Select a product in the brochure to open its current specification sheet online.",
    "/products",
  ),
  "/contact": guide(
    "Contact Potter Overseas",
    "How do I contact Potter Overseas about a wholesale order?",
    "Send your company name, contact number, delivery country and requirements through this form. For an itemised request, add products and quantities to a bulk quote.",
    "/quote",
  ),
  "/resources/fibre-to-tableware": guide(
    "What makes bagasse useful for tableware?",
    "Is the lid of a bagasse food container also made from sugarcane?",
    "A sugarcane fibre base can have a separate PET lid. Ask for the material of each component and check local disposal options for both.",
    "/category/food-containers",
  ),
  "/resources/sample-checklist": guide(
    "A sample checklist for takeaway packaging",
    "How do I test a clamshell with a divided base?",
    "Fill each compartment with its usual portion and close the box. After a typical journey, check the hinge, front tab and whether food moved between sections.",
    "/category/clamshells",
  ),
  "/resources/plan-a-shipment": guide(
    "How to write a bulk packaging enquiry",
    "How do I convert the number of pieces into cartons?",
    "Divide the pieces required by the listed pieces per carton. For example, 6,000 pieces at 2,000 per carton fill three cartons, subject to the supplier’s order minimum.",
    "/quote",
  ),
};
export function buyerGuide(
  route: string,
  category?: string,
  style?: CupStyle,
): Guide | undefined {
  return guides[style?.slug || category || route];
}

export function productName(p: Product) {
  if (p.specs.Material !== "Sugarcane bagasse" || /bagasse/i.test(p.name))
    return p.name;
  return p.name.replace(
    /(Round Plate|Oval Plate|Plate|School Meal Tray|Meal Tray|Clamshell|Burger Box|Bowl|Rectangular Container|Container|Sushi Tray|Meat Tray)\b/i,
    "Bagasse $1",
  );
}
export function productTitle(p: Product) {
  return productName(p)
    .replace(/ \(\d+ ml\)(?=.*Paper Cup)/, "")

    .replace(/(\(RGP\d+\)) – A .+$/, "$1")
    .replace(
      "Cutlery Kit Pouch (includes paper spoon, fork, knife & tissue)",
      "Paper Cutlery Kit with Tissue",
    );
}
const quantity = (v: string) =>
  /^\d+$/.test(v) ? Number(v).toLocaleString("en-US") : v;
export function productDescription(p: Product) {
  const sp = p.specs;
  const name = productName(p);
  const size = sp.Dimensions || sp["Top / base / height"];
  const carton = sp["Pieces per carton"];
  const info = [size, carton && quantity(carton) + " pieces per carton"]
    .filter(Boolean)
    .join(" · ");
  return (
    name +
    ". " +
    (info ? info + ". " : "") +
    "Request a bulk quote or sample from India."
  );
}
export function productAnswer(p: Product) {
  const sp = p.specs,
    pack = sp["Pieces per pack"],
    carton = sp["Pieces per carton"];
  if (!carton) return;
  const packs = Number(carton) / Number(pack);
  const extra =
    Number.isInteger(packs) && packs > 0
      ? " That's " +
        quantity(String(packs)) +
        " packs of " +
        quantity(pack) +
        "."
      : pack
        ? " Confirm the inner pack size before ordering."
        : "";
  return {
    question: "How is the " + productTitle(p) + " packed for bulk orders?",
    answer:
      "The " +
      productName(p) +
      " is listed at " +
      quantity(carton) +
      " pieces per carton." +
      extra,
  };
}
export function guideLink(data: Site, path: string) {
  const cat = data.categories.find(
    (c) => path.split("?")[0] === "/category/" + c.id,
  );
  const name =
    buyerGuide(
      path.split("?style=")[1] || path,
      cat && !path.includes("?") ? cat.id : undefined,
    )?.heading || cat?.name;
  if (path.startsWith("/category/") && !cat) return;
  if (path.startsWith("/resources/"))
    return data.article.find((a) => path === "/resources/" + a.id)?.title;
  return name;
}
