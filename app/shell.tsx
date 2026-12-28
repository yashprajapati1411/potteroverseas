"use client";
import { createContext, useState, useContext, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  ArrowRight,
  ChevronDown,
  Download,
  Search,
  Menu,
  X,
  Check,
  ClipboardList,
  Plus,
} from "lucide-react";
import {
  links,
  matches,
  type Item,
  type Product,
  type Site,
} from "@/lib/catalogue";
import { preference, track, report } from "./telemetry";
import Script from "next/script";
import { Analytics } from "@vercel/analytics/next";
type Shop = Site & {
  items: Item[];
  setItems: (i: Item[]) => void;
  quick: (p?: Product) => void;
  add: (p: Product, v?: string, sample?: boolean) => void;
};
const Context = createContext<Shop>(null!);
export const useShop = () => useContext(Context);
export { track };
export const url = (p: Product) => "/products/" + p.id;
export function Brand() {
  const { settings: s } = useShop();
  const [first, ...rest] = s.brand.split(" ");
  return (
    <Link href="/" className="brand" aria-label={s.brand + " home"}>
      <img src="/potter-logo.png" alt="" />
      <span>
        {first}
        <small>{rest.join(" ")}</small>
      </span>
    </Link>
  );
}
export function Dialog({
  children,
  title,
  close,
}: {
  children: React.ReactNode;
  title: string;
  close: () => void;
}) {
  let ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    let d = ref.current!;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="dialog">
        <button aria-label="Close" className="round close" onClick={close}>
          <X />
        </button>
        {children}
      </div>
    </dialog>
  );
}
export function Actions({ p }: { p: Product }) {
  const { items, add, quick } = useShop(),
    [variant, set] = useState(p.variants[0] || "");
  let added = items.some((i) => i.id === p.id && i.variant === variant);
  return (
    <>
      {!!p.variants.length && (
        <label>
          Finish
          <select value={variant} onChange={(e) => set(e.target.value)}>
            {p.variants.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
      )}
      <div className="row">
        {added ? (
          <Link href="/quote" className="btn" onClick={() => quick(undefined)}>
            <Check />
            View enquiry
          </Link>
        ) : (
          <button className="btn" onClick={() => add(p, variant)}>
            Add to Enquiry <Plus />
          </button>
        )}
        <Link
          href="/samples"
          className="btn outline"
          onClick={() => {
            add(p, variant, true);
            quick(undefined);
          }}
        >
          Request Sample
        </Link>
      </div>
      <Link
        className="textlink"
        href="/quote"
        onClick={() => {
          add(p, variant);
          quick(undefined);
        }}
      >
        Request Bulk Quote <ArrowRight />
      </Link>
    </>
  );
}
export function Shell({
  children,
  data,
  ga,
  gtm,
}: {
  children: React.ReactNode;
  data: Site;
  ga?: string;
  gtm?: string;
}) {
  const path = usePathname(),
    [panel, open] = useState(""),
    [q, setQ] = useState(""),
    [scrolled, setScroll] = useState(false),
    [selected, quick] = useState<Product>(),
    [items, setItems] = useState<Item[]>([]),
    [loaded, ready] = useState(false),
    [consent, agree] = useState("loading");
  const { categories, products, settings: s } = data;
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("potter-list") || "[]");
      setItems(saved.filter((i: Item) => products.some((p) => p.id === i.id)));
    } catch {}
    ready(true);
    agree(preference());
    const scroll = () => setScroll(scrollY > 26);
    scroll();
    window.addEventListener("scroll", scroll);
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") open("");
    };
    document.addEventListener("keydown", escape);
    return () => {
      window.removeEventListener("scroll", scroll);
      document.removeEventListener("keydown", escape);
    };
  }, []);
  useEffect(() => {
    if (loaded) {
      try {
        localStorage.setItem("potter-list", JSON.stringify(items));
      } catch {}
    }
  }, [items, loaded]);
  useEffect(() => {
    open("");
    quick(undefined);
    setQ("");
  }, [path]);
  const admin = path.startsWith("/admin");
  const lastView = useRef<string | null>(null);
  useEffect(() => {
    if (admin || consent !== "yes") return;
    function click(e: MouseEvent) {
      if (!(e.target instanceof Element)) return;
      const link = e.target.closest("a[href]");
      if (!(link instanceof HTMLAnchorElement)) return;
      if (link.protocol === "mailto:") track("email_click");
      else if (
        ["wa.me", "api.whatsapp.com", "web.whatsapp.com"].includes(
          link.hostname,
        ) ||
        link.protocol === "whatsapp:"
      )
        track("whatsapp_click");
      else if (link.origin === location.origin && link.pathname === "/quote")
        track("quote_click");
    }
    document.addEventListener("click", click, true);
    return () => document.removeEventListener("click", click, true);
  }, [admin, consent]);
  useEffect(() => {
    if (admin || consent !== "yes") {
      lastView.current = null;
      return;
    }
    if (lastView.current === path) return;
    lastView.current = path;
    window.dataLayer ||= [];
    if (ga && !window.gtag) {
      window.gtag = function () {
        window.dataLayer!.push(arguments);
      };
      window.gtag("js", new Date());
      window.gtag("config", ga, {
        send_page_view: false,
        page_location: location.origin + path,
        page_referrer: "",
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
      });
    } else if (!ga && gtm && !window.dataLayer.length) {
      window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    }
    track("page_view");
    if (path.startsWith("/products/")) track("product_view");
  }, [path, consent, ga, gtm, admin]);
  useEffect(() => {
    if (admin) return;
    let remaining = 5;
    const onError = (e: Event) => {
      if (remaining-- > 0)
        report(e.target === window ? "client_error" : "asset_error");
    };
    const onPromise = () => {
      if (remaining-- > 0) report("promise_error");
    };
    window.addEventListener("error", onError, true);
    window.addEventListener("unhandledrejection", onPromise);
    return () => {
      window.removeEventListener("error", onError, true);
      window.removeEventListener("unhandledrejection", onPromise);
    };
  }, [admin]);
  function add(p: Product, variant = "", sample = false) {
    let found = items.find((i) => i.id === p.id && i.variant === variant);
    setItems(
      found
        ? items.map((i) =>
            i === found ? { ...i, sample: sample || i.sample } : i,
          )
        : [
            ...items,
            {
              id: p.id,
              variant,
              quantity: 1,
              unit: "Pieces",
              custom: "",
              sample,
            },
          ],
    );
    track("add_to_enquiry");
  }
  const nav = [
    "/",
    "/products",
    "/about",
    "/sustainability",
    "/global-trade",
    "/contact",
  ].map((path) => [path, links[path]]);
  const results = products.filter((p) => matches(p, q)).slice(0, 6);
  function toggle(id: string) {
    open(panel === id ? "" : id);
  }
  const consentChoice = (v: string) => {
    const hadConsent = preference() === "yes";
    try {
      localStorage.setItem("po-consent", v);
    } catch {
      agree("no");
      return;
    }
    agree(v);
    if (v === "no" && hadConsent) {
      for (const cookie of document.cookie.split(";")) {
        const key = cookie.trim().split("=")[0];
        if (/^_(ga|gid|gat)(_|$)/.test(key)) {
          const clear = key + "=; Path=/; Max-Age=0";
          document.cookie = clear;
          const labels = location.hostname.split(".");
          while (labels.length > 1) {
            document.cookie = clear + "; Domain=" + labels.join(".");
            labels.shift();
          }
        }
      }
      if (ga || gtm) location.reload();
    }
  };
  return (
    <Context.Provider value={{ ...data, items, setItems, add, quick }}>
      <a className="skip" href="#main">
        Skip to content
      </a>
      {panel && panel !== "search" && (
        <button
          aria-label="Close navigation"
          className="scrim"
          onClick={() => open("")}
        />
      )}
      <header
        className={scrolled || panel || path !== "/" ? "solid" : ""}
        onClick={(e) => {
          if ((e.target as Element).closest("a")) open("");
        }}
      >
        <Brand />
        <nav>
          {nav.map(([href, text]) =>
            href === "/products" ? (
              <button
                key={href}
                className={path.startsWith(href) ? "active" : ""}
                onClick={() => toggle("products")}
                aria-expanded={panel === "products"}
              >
                Products <ChevronDown size={14} />
              </button>
            ) : (
              <Link
                className={
                  (path === href ? "active " : "") +
                  (href === "/quality" ? "qualityNav" : "")
                }
                key={href}
                href={href}
              >
                {text}
              </Link>
            ),
          )}
        </nav>
        <div className="tools">
          <button aria-label="Search products" onClick={() => toggle("search")}>
            <Search />
          </button>
          {!!items.length && (
            <Link
              className="basket"
              aria-label={items.length + " enquiry items"}
              href="/quote"
            >
              <ClipboardList />
              <b>{items.length}</b>
            </Link>
          )}
          <Link className="btn" href="/quote">
            Request a Quote <ArrowUpRight />
          </Link>
          <button
            className="hamb"
            aria-label="Toggle menu"
            aria-expanded={panel === "menu"}
            onClick={() => toggle("menu")}
          >
            {panel === "menu" ? <X /> : <Menu />}
          </button>
        </div>
        {panel === "menu" && (
          <div className="dropdown mobileNav">
            {[...nav, ...Object.entries(links).slice(7, 13)].map(([h, l]) => (
              <Link key={h} href={h}>
                {l}
                <ArrowUpRight />
              </Link>
            ))}
          </div>
        )}
        {panel === "products" && (
          <div className="dropdown">
            <div className="spread">
              <Link className="textlink" href="/products">
                All products <ArrowRight />
              </Link>
              <Link href="/quality" className="textlink">
                Quality &amp; Certifications
              </Link>
              <Link href="/catalogue" className="textlink">
                <Download />
                Download Catalogue
              </Link>
            </div>
            <div className="mega">
              {categories.map((c) => (
                <Link href={"/category/" + c.id} key={c.id}>
                  <img src={c.image} alt="" />
                  {c.name}
                </Link>
              ))}
            </div>
          </div>
        )}
      </header>
      {panel === "search" && (
        <Dialog title="Search products" close={() => open("")}>
          <h2>Product search</h2>
          <form action="/products">
            <label>
              Product, size or material
              <input
                autoFocus
                type="search"
                name="q"
                placeholder="Try 10-inch plates or 500 ml"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </label>
            {results.map((p) => (
              <Link
                className="searchItem"
                key={p.id}
                href={url(p)}
                onClick={() => open("")}
              >
                <img src={p.images[0]} alt="" />
                {p.name}
                <ArrowUpRight />
              </Link>
            ))}
            {!results.length && (
              <p>No matches. Try another size or category.</p>
            )}
            <button className="btn">
              View results <ArrowRight />
            </button>
          </form>
        </Dialog>
      )}
      {selected && (
        <Dialog title={selected.name} close={() => quick(undefined)}>
          <div className="quick">
            <img
              src={selected.images[0]}
              alt={selected.name + " illustration"}
            />
            <div>
              <small>Collection illustration</small>
              <h2>{selected.name}</h2>
              <p>{selected.description}</p>
              <p>
                {[selected.specs.Dimensions, selected.specs.Capacity]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
              <Actions key={selected.id} p={selected} />
              <Link
                className="textlink"
                href={url(selected)}
                onClick={() => quick(undefined)}
              >
                View specifications <ArrowRight />
              </Link>
            </div>
          </div>
        </Dialog>
      )}
      <main id="main" key={path}>
        {children}
      </main>
      <footer>
        <div className="foot">
          <div>
            <Brand />
            <p>Food packaging and tableware for international trade.</p>
            {s.address && <p>{s.address}</p>}
            {s.email && (
              <p>
                <a href={"mailto:" + s.email}>{s.email}</a>
              </p>
            )}
            {s.phone &&
              s.phone
                .split(/[,/\n]+/)
                .map((n) => n.trim())
                .filter(Boolean)
                .map((n) => (
                  <p key={n}>
                    <a href={"tel:" + n.replace(/\s+/g, "")}>{n}</a>
                  </p>
                ))}
            {Object.entries(s.social).map(([n, h]) => (
              <a href={h} key={n}>
                {n}
              </a>
            ))}
          </div>
          <div>
            <strong>Collections</strong>
            {categories.map((c) => (
              <Link key={c.id} href={"/category/" + c.id}>
                {c.name}
              </Link>
            ))}
          </div>
          <div>
            <strong>Company</strong>
            {Object.entries(links)
              .slice(1, 13)
              .map(([h, l]) => (
                <Link href={h} key={h}>
                  {l}
                </Link>
              ))}
          </div>
          <div>
            <strong>Product updates</strong>
            <p>Get new product and catalogue updates by email.</p>
            <Newsletter />
          </div>
        </div>
        <div className="spread">
          <small>
            © {new Date().getFullYear()} {s.brand}
          </small>
          <div className="row">
            {Object.entries(links)
              .slice(-3)
              .map(([h, l]) => (
                <Link key={h} href={h}>
                  {l}
                </Link>
              ))}
            {!admin && (
              <button onClick={() => agree("")}>Cookie settings</button>
            )}
          </div>
        </div>
      </footer>
      {!admin && !consent && (
        <aside className="consent" aria-label="Cookie preferences">
          <div>
            <strong>Cookie preferences</strong>
            <p>
              We save your enquiry list on this device. With your permission, we
              also measure visits and product interest
              {ga || gtm ? " using Google tools and cookies" : ""}.{" "}
              <Link href="/privacy">Privacy policy</Link>
            </p>
          </div>
          <div className="choices">
            <button onClick={() => consentChoice("no")}>Decline</button>
            <button onClick={() => consentChoice("yes")}>
              Allow analytics
            </button>
          </div>
        </aside>
      )}
      {!admin && (
        <Analytics
          beforeSend={(event) =>
            new URL(event.url, location.origin).pathname.startsWith("/admin")
              ? null
              : event
          }
        />
      )}
      {consent === "yes" &&
        !admin &&
        (ga ? (
          <Script src={"https://www.googletagmanager.com/gtag/js?id=" + ga} />
        ) : gtm ? (
          <Script src={"https://www.googletagmanager.com/gtm.js?id=" + gtm} />
        ) : null)}
    </Context.Provider>
  );
}
function Newsletter() {
  let [message, set] = useState("");
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        const fields = new FormData(e.currentTarget);
        try {
          let r = await fetch("/api/newsletter", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(Object.fromEntries(fields)),
          });
          set(
            r.ok
              ? "Subscription saved."
              : "Please check your email or try again later.",
          );
        } catch {
          set("Please try again later.");
        }
      }}
    >
      <label>
        Email address
        <input
          type="email"
          required
          maxLength={254}
          name="email"
          autoComplete="email"
        />
      </label>
      <input
        name="website"
        aria-hidden="true"
        tabIndex={-1}
        autoComplete="off"
        className="trap"
      />
      <button className="textlink">
        Subscribe <ArrowRight />
      </button>
      <p role="status">{message}</p>
    </form>
  );
}
