"use client";
import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Plus,
  Boxes,
  Globe2,
  FileCheck2,
  MessagesSquare,
} from "lucide-react";
import { track, useShop } from "./shell";
import { DownloadLink, Shelf } from "./catalog";
import { Coffee } from "./coffee";
import { CupRange } from "./cup-range";
import { FibrePlate } from "./fibre-plate";
import { Stage } from "./stage";
export function Intro() {
  const { settings: s } = useShop();
  return (
    <section id="about" className="pad pair">
      <div>
        <div className="eyebrow">About {s.brand}</div>
        <h2>
          From the field to <em>food service.</em>
        </h2>
        <p>{s.intro}</p>
        <Link className="textlink" href="/global-trade">
          How to source bagasse tableware from India <ArrowRight />
        </Link>
      </div>
      <div className="collage">
        <img
          loading="lazy"
          src="/cafe.webp"
          alt="Lunch served in fibre containers"
        />
        <img
          loading="lazy"
          src="/boxes.webp"
          alt="Bagasse food packaging boxes"
        />
      </div>
    </section>
  );
}
export function Collections() {
  const { categories, products } = useShop(),
    [n, set] = useState(0),
    c = categories[n];
  if (!c) return null;
  return (
    <section className="pad tone">
      <div className="spread">
        <h2>Our collections</h2>
        <Link href="/products" className="textlink">
          All products <ArrowRight />
        </Link>
      </div>
      <div className="pair collections">
        <div>
          {categories.map((c, i) => (
            <button
              key={c.id}
              onFocus={() => set(i)}
              onMouseEnter={() => set(i)}
              onClick={() => set(i)}
              aria-pressed={i === n}
            >
              {c.name}
              <sup>{products.filter((p) => p.category === c.name).length}</sup>
              <ArrowUpRight />
            </button>
          ))}
        </div>
        <div className="preview" key={c.id}>
          <Link href={"/category/" + c.id}>
            <img loading="lazy" src={c.image} alt={c.name} />
          </Link>
          <p>{c.description}</p>
          <Link className="textlink" href={"/category/" + c.id}>
            Explore Collection <ArrowRight />
          </Link>
        </div>
      </div>
    </section>
  );
}
export function Trade() {
  const { market } = useShop(),
    [region, filter] = useState(""),
    [id, select] = useState(""),
    list = market.filter((m) => !region || m.region === region),
    m = list.find((x) => x.id === id) || list[0];
  return (
    <section id="export-journey" className="pad pair dark world">
      <Stage kind="earth" market={m} />
      <div>
        <div className="eyebrow">Global trade</div>
        <h2>
          From India to <em>your market.</em>
        </h2>
        {!!m && (
          <>
            <div className="row">
              <select
                aria-label="Region"
                value={region}
                onChange={(e) => filter(e.target.value)}
              >
                <option value="">All regions</option>
                {[...new Set(market.map((x) => x.region))].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
              <select
                aria-label="Country"
                value={m.id}
                onChange={(e) => select(e.target.value)}
              >
                {list.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.country}
                  </option>
                ))}
              </select>
            </div>
            <p>
              {m.country} ·{" "}
              {m.confirmed ? "Confirmed export market" : "Potential market"}
            </p>
            <small>
              Routes from India are illustrative. Confirm ports and freight
              options with your enquiry.
            </small>
          </>
        )}
        <div>
          <Link className="textlink" href="/quote">
            Discuss your destination <ArrowRight />
          </Link>
        </div>
      </div>
    </section>
  );
}
export function Strengths() {
  return (
    <section className="pad tone">
      <h2>Buying in bulk</h2>
      <div className="features">
        {[Boxes, MessagesSquare, Globe2].map((Icon, i) => (
          <div key={i}>
            <Icon />
            <h3>
              {["Compare the pack", "Ask for samples", "Plan the shipment"][i]}
            </h3>
            <p>
              {
                [
                  "Check pieces per pack and carton alongside materials and dimensions.",
                  "Bring sample requests and custom packaging notes together for each product.",
                  "Include the destination port, required documents and trade terms in one request.",
                ][i]
              }
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
export function Industries() {
  const data = [
    "Restaurants and cafés",
    "Hotels and resorts",
    "Food delivery",
    "Catering",
    "Supermarkets",
    "Packaging distributors",
    "International wholesalers",
    "Institutional food services",
    "Event organisers",
  ];
  const [i, set] = useState(0);
  return (
    <section className="pad pair">
      <img
        loading="lazy"
        src="/cafe.webp"
        alt="Café lunch in bagasse tableware"
      />
      <div>
        <div className="eyebrow">Industries we serve</div>
        <h2>{data[i]}</h2>
        <p>
          {
            [
              "Pair bowls and plates with serving sizes across the menu.",
              "Compare breakfast service and in-room meal formats.",
              "Test closures and stack height on the delivery route.",
              "Choose divided trays to separate multiple courses.",
              "Compare trays and covers for the chilled counter.",
              "Build a range by material and pack size.",
              "Bring several product families into one export enquiry.",
              "Plan portion counts and divided meal service.",
              "Match single-serve formats to the guest list.",
            ][i]
          }
        </p>
        <div className="cats">
          {data.map((x, j) => (
            <button
              className={i === j ? "chosen" : ""}
              key={x}
              onClick={() => set(j)}
            >
              {x}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
export function Sustainability() {
  return (
    <section id="cane-to-table" className="pad pair tone material">
      <div>
        <div className="eyebrow">Sustainability</div>
        <h2>
          From sugarcane <em>to plates.</em>
        </h2>
        <p>
          Bagasse is the fibre left when sugarcane is pressed for juice.
          Moulding this agricultural residue into tableware makes use of a
          renewable resource. Matching each portion to the right pack can also
          reduce unnecessary material.
        </p>
        <p>
          Check coatings, local collection facilities and the separate disposal
          requirements for lids before choosing a format.
        </p>
        <Link className="textlink" href="/resources/fibre-to-tableware">
          Read about bagasse <ArrowRight />
        </Link>
      </div>
      <FibrePlate />
    </section>
  );
}
export function Quality() {
  let { certificate } = useShop();
  return (
    <section className="pad pair">
      <div>
        <FileCheck2 />
        <h2>Quality &amp; certifications</h2>
      </div>
      <div>
        <p>
          Which product, food type and market do you need documentation for?
          Include these details when requesting food-contact reports, material
          records or inspection documents.
        </p>
        {certificate.map((x) => (
          <details key={x.id}>
            <summary>{x.title}</summary>
            <iframe title={x.title} src={x.file} />
            <a href={x.file} download>
              Download document
            </a>
          </details>
        ))}
        <Link className="textlink" href="/contact">
          Request documentation <ArrowRight />
        </Link>
      </div>
    </section>
  );
}
export function Book() {
  const { settings: s, products } = useShop();
  return (
    <section className="pad pair tone">
      <a
        className="cover"
        aria-label="Download the food packaging collection"
        onClick={() => track("catalogue_download")}
        href={s.catalogue || "/api/pdf/catalogue"}
      >
        <img
          loading="lazy"
          src="/catalogue-cover.webp"
          width="640"
          height="906"
          alt={s.brand + " food packaging collection"}
        />
      </a>
      <div>
        <h2>The product catalogue</h2>
        <p>
          Browse {products.length} products by collection, compare pack and
          carton quantities, and select a product in the PDF to see its full
          specifications.
        </p>
        <div className="row">
          <DownloadLink />
          <Link href="/products" className="textlink">
            View online <ArrowUpRight />
          </Link>
        </div>
        <Link href="/contact?request=catalogue" className="textlink">
          Request updated catalogue <ArrowRight />
        </Link>
      </div>
    </section>
  );
}
export function FAQs() {
  const { faq } = useShop();
  return (
    <section className="pad pair faq">
      <h2>
        Frequently asked <em>questions.</em>
      </h2>
      <div>
        {faq.map((f) => (
          <details key={f.id}>
            <summary>
              <h3>
                {f.question}
                <Plus />
              </h3>
            </summary>
            <p>{f.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
export function CTA() {
  const { settings: s } = useShop();
  return (
    <section className="pad cta dark">
      <h2>
        Let’s Build a Greener <em>Global Supply Chain.</em>
      </h2>
      <p>
        Discover reliable food packaging solutions for your business and
        international market requirements.
      </p>
      <div className="row">
        <Link className="btn" href="/quote">
          Request a Quote <ArrowUpRight />
        </Link>
        <Link className="textlink" href="/samples">
          Request Samples
        </Link>
        <DownloadLink />
        <Link className="textlink" href="/contact">
          Contact Our Team
        </Link>
        {s.whatsapp && (
          <a className="textlink" href={"https://wa.me/" + s.whatsapp}>
            WhatsApp Enquiry
          </a>
        )}
      </div>
    </section>
  );
}
export function Home() {
  return (
    <>
      <Coffee />
      <CupRange />
      <Collections />
      <Intro />
      <Sustainability />
      <Shelf />
      <Strengths />
      <Industries />
      <Trade />
      <Quality />
      <Book />
      <FAQs />
      <CTA />
    </>
  );
}
