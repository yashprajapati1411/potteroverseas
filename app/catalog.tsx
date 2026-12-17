"use client";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  ArrowLeft,
  Plus,
  Check,
  LayoutGrid,
  List,
  Search,
  SlidersHorizontal,
  Download,
  ZoomIn,
  Rotate3D,
  X,
} from "lucide-react";
import { matches, type Product, type Category } from "@/lib/catalogue";
import { Actions, Dialog, url, useShop, track } from "./shell";
import { CupRange } from "./cup-range";
import { inCollection, type CupStyle } from "@/lib/cups";
import { Stage } from "./stage";
export function Card({
  p,
  compare,
}: {
  p: Product;
  compare?: React.ReactNode;
}) {
  const { quick, items, add } = useShop();
  return (
    <article className="card">
      <div className="cardimg">
        <Link href={url(p)}>
          <img src={p.images[0]} alt={p.name} loading="lazy" decoding="async" />
        </Link>
        <button
          aria-label={"Quick View — " + p.name}
          className="peek"
          onClick={() => quick(p)}
        >
          Quick View <ZoomIn size={16} />
        </button>
      </div>
      <div className="spread">
        <small>{p.specs.Material}</small>
        {compare}
      </div>
      <h3>
        <Link href={url(p)}>{p.name}</Link>
      </h3>
      <small>
        {[p.specs.Dimensions, p.specs.Capacity].filter(Boolean).join(" · ")}
      </small>
      <div className="spread">
        <Link
          aria-label={"View specifications for " + p.name}
          className="textlink"
          href={url(p)}
        >
          View specifications <ArrowUpRight />
        </Link>
        {items.some((i) => i.id === p.id) ? (
          <Link href="/quote" aria-label="View enquiry" className="round">
            <Check />
          </Link>
        ) : (
          <button
            aria-label={"Add to enquiry — " + p.name}
            className="round"
            onClick={() => (p.variants.length ? quick(p) : add(p))}
          >
            <Plus />
          </button>
        )}
      </div>
    </article>
  );
}
export function Shelf({
  title = "Featured products",
  related,
}: {
  title?: string;
  related?: Product[];
}) {
  let { products } = useShop(),
    list = related || products.filter((p) => p.featured),
    [n, set] = useState(0);
  if (!list.length) return null;
  return (
    <section className="pad">
      <div className="spread">
        <h2>{title}</h2>
        <div className="row">
          <button
            aria-label="Previous product"
            className="round"
            onClick={() => set((n + list.length - 1) % list.length)}
          >
            <ArrowLeft />
          </button>
          <button
            aria-label="Next product"
            className="round"
            onClick={() => set((n + 1) % list.length)}
          >
            <ArrowRight />
          </button>
        </div>
      </div>
      <div className="cards shelf">
        {[...list.slice(n), ...list.slice(0, n)].slice(0, 3).map((p) => (
          <Card p={p} key={p.id} />
        ))}
      </div>
    </section>
  );
}
export function Catalog({
  category,
  style,
  initial,
}: {
  category?: Category;
  style?: CupStyle;
  initial: string;
}) {
  const { products, categories } = useShop();
  const [q, setQ] = useState(initial),
    [filters, filter] = useState<Record<string, string>>({}),
    [sort, order] = useState("Featured"),
    [list, view] = useState(false),
    [expanded, expand] = useState(false),
    [compare, choose] = useState<Product[]>([]),
    [show, toggle] = useState(false);
  const base = products.filter((p) => inCollection(p, category?.name, style));
  const keys = [
    "Material",
    "Dimensions",
    "Capacity",
    "Shape",
    "Compartments",
    "Application",
    "Variant",
    "Matching accessories",
    "Cup style",
  ];
  function values(p: Product, k: string) {
    return k === "Application"
      ? p.applications
      : k === "Variant"
        ? p.variants
        : k === "Matching accessories"
          ? products
              .filter((v) => p.accessories.includes(v.id))
              .map((v) => v.name)
          : p.specs[k]
            ? [p.specs[k]]
            : [];
  }
  let result = base.filter(
    (p) =>
      matches(p, q) &&
      keys.every((k) => !filters[k] || values(p, k).includes(filters[k])),
  );
  if (sort !== "Featured")
    result.sort(
      (a, b) =>
        a.name.localeCompare(b.name, "en", { numeric: true }) *
        (sort === "Name A–Z" ? 1 : -1),
    );
  return (
    <section className="catalog wrap">
      {category?.id === "paper-cups" && <CupRange compact active={style} />}
      <div className="cats">
        {[{ name: "All Products", id: "" }, ...categories].map((c) => (
          <Link
            key={c.id}
            className={(category?.id || "") === c.id ? "chosen" : ""}
            href={c.id ? "/category/" + c.id : "/products"}
          >
            {c.name}
          </Link>
        ))}
      </div>
      <div className="toolbar">
        <div className="inputIcon">
          <Search />
          <input
            aria-label="Product search"
            list="suggestions"
            type="search"
            placeholder="Search by name, size or material"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <datalist id="suggestions">
          {result.slice(0, 7).map((p) => (
            <option key={p.id}>{p.name}</option>
          ))}
        </datalist>
        <button
          className="btn outline"
          onClick={() => expand(!expanded)}
          aria-expanded={expanded}
        >
          <SlidersHorizontal /> Filters{" "}
          {Object.values(filters).filter(Boolean).length || ""}
        </button>
        <select
          value={sort}
          aria-label="Sort"
          onChange={(e) => order(e.target.value)}
        >
          {["Featured", "Name A–Z", "Name Z–A"].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <button
          aria-label="Grid view"
          aria-pressed={!list}
          onClick={() => view(false)}
        >
          <LayoutGrid />
        </button>
        <button
          aria-label="List view"
          aria-pressed={list}
          onClick={() => view(true)}
        >
          <List />
        </button>
      </div>
      {expanded && (
        <div className="fields">
          {keys.map((k) => {
            let options = [...new Set(base.flatMap((p) => values(p, k)))];
            return (
              options.length > 0 && (
                <label key={k}>
                  {k}
                  <select
                    value={filters[k] || ""}
                    onChange={(e) =>
                      filter({ ...filters, [k]: e.target.value })
                    }
                  >
                    <option value="">Any</option>
                    {options.sort().map((v) => (
                      <option key={v}>{v}</option>
                    ))}
                  </select>
                </label>
              )
            );
          })}
        </div>
      )}
      <div className="spread">
        <h2 className="catalogCount" aria-live="polite">
          {result.length} products
        </h2>
        <button
          className="textlink"
          onClick={() => {
            filter({});
            setQ("");
          }}
        >
          Clear filters
        </button>
      </div>
      <small>
        Images illustrate each collection. Request a sample to check the exact
        item.
      </small>
      <div className={"cards " + (list ? "list" : "")}>
        {result.map((p) => (
          <Card
            key={p.id}
            p={p}
            compare={
              <label className="check">
                <input
                  type="checkbox"
                  disabled={compare.length === 3 && !compare.includes(p)}
                  checked={compare.includes(p)}
                  onChange={(e) =>
                    choose(
                      e.target.checked
                        ? [...compare, p]
                        : compare.filter((x) => x !== p),
                    )
                  }
                />
                Compare
              </label>
            }
          />
        ))}
      </div>
      {!result.length && <p>Try a different size or clear the filters.</p>}
      {!!compare.length && (
        <div className="compare">
          <button disabled={compare.length < 2} onClick={() => toggle(true)}>
            {compare.length === 1
              ? "Select another product"
              : "Compare " + compare.length + " products"}
          </button>
          <button aria-label="Clear comparison" onClick={() => choose([])}>
            <X />
          </button>
        </div>
      )}
      {show && (
        <Dialog title="Compare products" close={() => toggle(false)}>
          <h2>Compare products</h2>
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  <th>Specification</th>
                  {compare.map((p) => (
                    <th key={p.id}>
                      <Link href={url(p)}>{p.name}</Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[...new Set(compare.flatMap((p) => Object.keys(p.specs)))].map(
                  (k) => (
                    <tr key={k}>
                      <th>{k}</th>
                      {compare.map((p) => (
                        <td key={p.id}>{p.specs[k] || "—"}</td>
                      ))}
                    </tr>
                  ),
                )}
              </tbody>
            </table>
          </div>
        </Dialog>
      )}
    </section>
  );
}
function similarity(p: Product, other: Product) {
  const size = (name: string) =>
    name.match(/^\d+(?: × \d+)*(?:-inch| oz| ml)?/)?.[0];
  return (
    Number(!!size(p.name) && size(p.name) === size(other.name)) * 4 +
    Number(!!p.specs.Capacity && p.specs.Capacity === other.specs.Capacity) *
      2 +
    Number(
      !!p.specs.Compartments &&
        p.specs.Compartments === other.specs.Compartments,
    )
  );
}
export function Detail({
  p,
  children,
}: {
  p: Product;
  children?: React.ReactNode;
}) {
  const { products, add } = useShop(),
    [img, set] = useState(p.images[0]),
    [zoom, open] = useState(false),
    [model, show] = useState(false);
  let compatible = products.filter((x) => p.accessories.includes(x.id)),
    gallery = [...p.images];
  if (p.images[0] === "/box.webp") gallery.push("/boxes.webp");
  if (p.images[0] === "/plate.webp") gallery.push("/plates.webp");
  if (p.images[0] === "/plate.webp") gallery.push("/fibre.webp");
  let canView =
    !!p.model ||
    (p.specs.Shape === "Round" &&
      !p.specs.Compartments &&
      !!p.specs.Dimensions);
  return (
    <>
      <section className="pair detail wrap">
        <div>
          <div className="viewer">
            {model ? (
              <Stage kind="product" product={p} />
            ) : (
              <button aria-label="Enlarge image" onClick={() => open(true)}>
                <img
                  src={img}
                  fetchPriority="high"
                  alt={
                    img === "/fibre.webp"
                      ? "Sugarcane fibre and plates"
                      : p.name + " illustration"
                  }
                />
                <ZoomIn />
              </button>
            )}
          </div>
          <div className="row thumbs">
            {gallery.map((src, index) => (
              <button
                aria-label={"Show image " + (index + 1)}
                aria-pressed={!model && img === src}
                key={src}
                onClick={() => {
                  show(false);
                  set(src);
                }}
              >
                <img src={src} alt="" />
              </button>
            ))}
            {canView && (
              <button className="btn outline" onClick={() => show(!model)}>
                <Rotate3D />
                {model ? "Gallery" : "Explore 3D"}
              </button>
            )}
          </div>
          <small>
            {model
              ? "Drag to rotate and pinch or scroll to zoom. Illustrative profile."
              : "Collection illustration. Confirm the exact shape and finish with a sample."}
          </small>
        </div>
        <div>
          <div className="eyebrow">{p.category}</div>
          <h1>{p.name}</h1>
          <p>{p.description}</p>
          <Actions p={p} />
          <h2 className="subhead">Technical specifications</h2>
          <table>
            <tbody>
              {Object.entries({
                ...p.specs,
                Applications: p.applications.join(", "),
              })
                .filter(([, v]) => v)
                .map(([k, v]) => (
                  <tr key={k}>
                    <th>{k}</th>
                    <td>{v}</td>
                  </tr>
                ))}
            </tbody>
          </table>
          <p>
            Confirm final packing, order minimums and customisation options with
            your quote.
          </p>
          <a className="textlink" href={p.document || "/api/pdf/" + p.id}>
            <Download /> Download specification sheet
          </a>
          {compatible.length > 0 && (
            <>
              <h2 className="subhead">Matching formats</h2>
              {compatible.map((x) => (
                <Link key={x.id} className="textlink" href={url(x)}>
                  {x.name}
                  <ArrowUpRight />
                </Link>
              ))}
              <p>Check fit with samples before ordering.</p>
            </>
          )}
        </div>
      </section>
      {children}
      {zoom && (
        <Dialog title={p.name} close={() => open(false)}>
          <img className="zoom" src={img} alt={p.name} />
        </Dialog>
      )}
      <Shelf
        title="Related products"
        related={products
          .filter((x) => x.category === p.category && x.id !== p.id)
          .sort((a, b) => similarity(p, b) - similarity(p, a))}
      />
    </>
  );
}
export function DownloadLink() {
  let { settings } = useShop();
  return (
    <a
      href={settings.catalogue || "/api/pdf/catalogue"}
      className="btn"
      onClick={() => track("catalogue_download")}
    >
      Download Catalogue <Download />
    </a>
  );
}
