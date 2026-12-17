// Generate the offline editorial inventory after scripts/discovery.cjs.
const fs = require("node:fs"),
  { rows } = require("../tmp/discovery-after.json");
const products = require("../data/products.json");
const topics = {
  "/": "paper cups and bagasse tableware from India",
  "/about": "food packaging merchant exporter Ahmedabad",
  "/products": "wholesale food packaging India",
  "/global-trade": "bulk food packaging exports from India",
  "/industries": "takeaway and catering packaging by industry",
  "/quality": "food packaging quality documents",
  "/sustainability": "sugarcane bagasse packaging disposal",
  "/contact": "Potter Overseas Ahmedabad contact",
  "/quote": "bulk packaging quote",
  "/samples": "paper cup and bagasse product samples",
  "/catalogue": "Potter Overseas food packaging catalogue PDF",
  "/resources": "foodservice packaging buying guides",
  "/faq": "bulk packaging order minimums and shipping FAQ",
  "/resources/fibre-to-tableware": "what is sugarcane bagasse tableware",
  "/resources/plan-a-shipment": "how to request a bulk packaging quote",
  "/resources/sample-checklist": "how to test takeaway packaging samples",
  "/category/clamshells": "bagasse clamshell boxes wholesale",
  "/category/food-containers": "bagasse takeaway food containers with lids",
  "/category/plates": "sugarcane bagasse plates wholesale",
  "/category/meal-trays": "compartment bagasse meal trays",
  "/category/paper-cups": "wholesale paper cups India",
  "/category/bowls": "sugarcane bagasse bowls bulk",
  "/category/pet-dome-lids": "PET dome lids for food containers",
  "/category/pla-straws": "paper wrapped PLA straws",
  "/category/meat-trays": "laminated and plain bagasse meat trays",
  "/category/cutlery": "paper cutlery kits wholesale",
};
const intent = (r) =>
  r.path.startsWith("/products/")
    ? "Product"
    : r.path.startsWith("/category/")
      ? "Collection"
      : ["/terms", "/privacy", "/sitemap"].includes(r.path)
        ? "Navigation"
        : ["/quote", "/samples", "/contact", "/catalogue"].includes(r.path)
          ? "Enquiry"
          : r.path.startsWith("/resources") ||
              ["/faq", "/sustainability", "/quality"].includes(r.path)
            ? "Research"
            : "Supplier";
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const html = rows
  .map((r) => {
    const sku = products.find((x) => r.path === "/products/" + x.id);
    const phrase =
      topics[r.path] ||
      (sku
        ? r.title.split(" | ")[0].replace(/\s*×\s*/g, "x")
        : r.title.split(" | ")[0]);
    const spec = sku
      ? [
          sku.specs.Material,
          sku.specs.Compartments && sku.specs.Compartments + " CP",
          sku.specs.Capacity,
          sku.specs["Pieces per carton"] &&
            sku.specs["Pieces per carton"] + " per carton",
        ]
          .filter(Boolean)
          .join(" · ")
      : "";
    return (
      '<tr data-group="' +
      intent(r) +
      '"><td><small>' +
      intent(r) +
      "</small><b>" +
      esc(phrase) +
      "</b>" +
      esc(spec) +
      "<code>" +
      esc(r.path) +
      "</code></td><td><b>" +
      esc(r.title) +
      "</b>" +
      esc(r.description) +
      "</td><td><b>" +
      esc(r.h1) +
      "</b>" +
      esc(r.questions[0] || "") +
      "</td><td>" +
      r.depth +
      " / " +
      r.inbound +
      "</td></tr>"
    );
  })
  .join("\n");
fs.mkdirSync("output", { recursive: true });
fs.writeFileSync(
  "output/Keyword-map.html",
  '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Potter Overseas · Keyword map</title>' +
    '<style>body{font:15px/1.55 system-ui;color:#36271f;background:#fbf8f4;margin:4vw}header{max-width:72ch}h1{font:normal clamp(2.6em,5vw,4.6em)/1.05 Georgia;margin:.3em 0}small,label{color:#874a36;text-transform:uppercase;letter-spacing:.12em;font-weight:700;font-size:.76em}input,select{font:inherit;color:inherit;border:1px solid #ccafa0;border-radius:5px;padding:10px;max-width:100%;box-sizing:border-box}form{display:flex;gap:14px;flex-wrap:wrap;align-items:center;padding:18px 0}table{width:100%;text-align:left;border-collapse:collapse}td,th{padding:16px;vertical-align:top}th{background:#743d30;color:white;position:sticky;top:0}td{border-bottom:1px solid #e6d5c6;width:30%}td:last-child{width:10%}tr:hover{background:#fff}b,code{display:block;overflow-wrap:anywhere}b{margin-bottom:.35em}code{font-size:12px;color:#7b4d39;margin-top:8px}output{font-weight:600}@media(max-width:740px){thead{display:none}tr:not([hidden]),td{display:block;width:auto!important}tr{border-top:2px solid #884733}td:last-child:before{content:"Depth / inbound  "}}@media print{form{display:none}tr{break-inside:avoid}}</style>' +
    "<header><small>Potter Overseas &nbsp; / &nbsp; Search audit &nbsp; / &nbsp; 17 Dec 2026</small><h1>Page & keyword map</h1><p>These target phrases reflect catalogue facts and buyer intent. Search Console demand and rankings are unverified. The last column shows the shortest path from home in clicks and how many other pages link here.</p></header>" +
    '<form onsubmit="return false"><input type="search" id="term" aria-label="Filter pages" placeholder="Try 3 CP or paper cups"><select id="group" aria-label="Page purpose"><option value="">All pages</option>' +
    [...new Set(rows.map(intent))]
      .map((x) => "<option>" + x + "</option>")
      .join("") +
    '</select><output aria-live="polite"></output></form>' +
    "<table><thead><tr><th>Target phrase & path</th><th>Page title & description</th><th>H1 & first question heading</th><th>Depth / inbound</th></tr></thead><tbody>" +
    html +
    "</tbody></table>" +
    '<script>const filter=()=>{const words=document.querySelector("#term").value.trim().toLowerCase().split(/\\s+/),group=document.querySelector("#group").value;let n=0;for(const row of document.querySelectorAll("tbody tr")){row.hidden=(!!group&&row.dataset.group!==group)||words.some(w=>!row.textContent.toLowerCase().includes(w));if(!row.hidden)n++}document.querySelector("output").textContent=n+" pages"};document.querySelector("form").oninput=filter;filter()</script></html>',
);
