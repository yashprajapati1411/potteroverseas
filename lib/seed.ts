export const settings = {
  id: "site",
  brand: "Potter Overseas",
  logo: "",
  forest: "#103f31",
  heading: "Editorial",
  email: "contact@potteroverseas.com",
  phone: "9624865617, 9924549400",
  address: "Ahmedabad, Gujarat, India",
  whatsapp: "919624865617",
  social: {},
  intro:
    "Potter Overseas connects international buyers with suppliers of sugarcane bagasse tableware and food packaging. Whether you stock a distribution centre or run a food service business, you can compare formats, request samples and bring your requirements together in one enquiry.",
  banner: "",
  hero: "/hero.webp",
  headline: "Sustainable Products. Global Possibilities.",
  subheading:
    "Connecting international markets with responsibly sourced food packaging and sustainable tableware solutions.",
  catalogue: "",
  seo: {},
};
export const faq = [
  [
    "What is the minimum order quantity?",
    "Minimums depend on the product, finish and packing format. Send your expected volume for each item so the team can confirm the minimums for your order.",
  ],
  [
    "Can I request samples before a bulk order?",
    "Choose Request Samples on a product page. Include your delivery country and testing requirements. Availability, sample costs and freight are confirmed separately.",
  ],
  [
    "Can I mix products in a bulk order?",
    "Add each size and quantity to one enquiry. Ask about mixed-carton or container options for your destination.",
  ],
  [
    "Can I customise a product?",
    "Include a drawing reference, dimensions or finish in the product notes. Feasibility and tooling depend on the supplier.",
  ],
  [
    "Do you offer private-label packaging?",
    "Tell us the pack count, artwork needs and languages for each market. Private-label options need confirmation for each order.",
  ],
  [
    "Which countries can I import to?",
    "Share your country and destination port. The trade map shows markets of interest. Shipping routes and import requirements are checked individually.",
  ],
  [
    "What should I include in a quote request?",
    "List the product sizes, quantities and delivery destination. Add your target date and any packing or labelling requirements.",
  ],
  [
    "Who arranges shipping?",
    "Add a preferred Incoterm and named port or place. The quote can then identify which party arranges freight and insurance.",
  ],
  [
    "When will my order arrive?",
    "Include your target delivery date. Timelines depend on product availability, approvals, transport schedules and customs clearance.",
  ],
  [
    "How do I check product certifications?",
    "Specify the product, destination and documents you need. Ask for current reports covering the exact material and intended use.",
  ],
  [
    "Where can I find technical specifications?",
    "Open any product to view the available dimensions and packing details or download a PDF sheet. Confirm final tolerances and lid fit against a sample.",
  ],
].map(([question, answer], i) => ({ id: "faq-" + i, question, answer }));
export const article = [
  {
    id: "fibre-to-tableware",
    title: "What makes bagasse useful for tableware?",
    image: "/fibre.webp",
    body: "Once sugarcane is pressed for juice, a mass of fibrous material remains. This is bagasse. Separating and pulping those fibres makes it possible to mould them into shallow plates, deeper bowls and divided trays.\n\nFor buyers, the first question is what the dish will hold. Test a sample with the actual food at serving temperature and check the rim after the expected holding time. Include oily sauces and any reheating steps in the test plan.\n\nAsk about coatings, laminates and lids separately. Material composition and local collection rules determine which disposal options are practical.",
  },
  {
    id: "sample-checklist",
    title: "A sample checklist for takeaway packaging",
    image: "/cafe.webp",
    body: "Start with the longest delivery on your menu. Fill a sample to the usual portion, close it and let it stand for that journey. Check the base and seams over a clean surface.\n\nStack the same number of packs you would send with a driver. Look for movement at the corners, lid distortion and any transfer between compartments. Check how the packs fit your bags.\n\nRecord the format, fill weight, time, temperature and results alongside the product reference. Share these notes before approving a bulk specification.",
  },
  {
    id: "plan-a-shipment",
    title: "How to write a bulk packaging enquiry",
    image: "/boxes.webp",
    body: "List a quantity and unit for each format. If you buy by the carton, include the expected inner pack count. Mark any products that need separate labels or retail sleeves.\n\nName your destination port and delivery point. A target arrival date is more useful than a general urgency note. Specify the trade term you prefer and whether you need freight quoted separately.\n\nAttach your document requirements to the same product list. Identify the intended food contact conditions and any market-specific labelling requirements before approving samples.",
  },
];
export const market = [
  ["United States", "North America", 40.7, -74],
  ["United Kingdom", "Europe", 51.5, -0.1],
  ["United Arab Emirates", "Middle East", 25, 55],
  ["Singapore", "Asia-Pacific", 1.3, 104],
  ["South Africa", "Africa", -34, 18.4],
  ["Australia", "Asia-Pacific", -33.9, 151],
].map(([country, region, lat, lng], i) => ({
  id: "market-" + i,
  country,
  region,
  lat,
  lng,
  confirmed: false,
}));
