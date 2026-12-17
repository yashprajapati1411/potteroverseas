import {
  buyerGuide,
  guideLink,
  pageTitles,
  productTitle,
  productName,
  productDescription,
  productAnswer,
} from "@/lib/buyer-guide";
import { site } from "@/lib/db";
import { links, type Site } from "@/lib/schema";
import { notFound } from "next/navigation";
import Link from "next/link";
import {
  Home,
  Intro,
  Strengths,
  Trade,
  Industries,
  Quality,
  FAQs,
  Book,
  Sustainability,
  CTA,
} from "../home";
import { Catalog, Detail } from "../catalog";
import { Enquiry } from "../forms";
type Props = {
  params: Promise<{ path?: string[] }>;
  searchParams: Promise<{ q?: string; style?: string; request?: string }>;
};
import { origin, descriptions } from "@/lib/seo";
import { availableStyles, cupHref, inCollection } from "@/lib/cups";
async function resolve(params: Props["params"], search: Props["searchParams"]) {
  const { path = [] } = await params,
    data = await site(),
    [base, id] = path,
    main = "/" + path.join("/"),
    query = await search,
    style =
      main === "/category/paper-cups"
        ? availableStyles(data.products).find((s) => s.slug === query.style)
        : undefined,
    route = style ? cupHref(style) : main;
  const p =
      (base === "products" && data.products.find((p) => p.id === id)) ||
      undefined,
    c =
      (base === "category" && data.categories.find((c) => c.id === id)) ||
      undefined,
    a =
      (base === "resources" && data.article.find((a) => a.id === id)) ||
      undefined;
  if (path.length > 2 || (id && !p && !c && !a)) notFound();
  const title = style
    ? style.name + " Paper Cups"
    : p?.name || c?.name || a?.title || links[route];
  if (!title) notFound();
  const guide = buyerGuide(route, c?.id, style);
  const filtered = (base === "products" || !!c) && query.q !== undefined;
  const noindex =
    filtered ||
    (base === "contact" && query.request === "catalogue") ||
    (query.style !== undefined && !style);
  return {
    data,
    p,
    c,
    a,
    title,
    route,
    base,
    style,
    query,
    guide,
    filtered,
    noindex,
  };
}
export async function generateMetadata({ params, searchParams }: Props) {
  const {
    data: { settings: s },
    p,
    c,
    a,
    title,
    route,
    style,
    guide,
    noindex,
  } = await resolve(params, searchParams);
  const override = s.seo[route];
  const subject = p
    ? productTitle(p)
    : pageTitles[route] || guide?.heading || title;
  const heading =
    override?.title ||
    subject +
      (subject.toLowerCase().includes(s.brand.toLowerCase()) ||
      subject.length + s.brand.length + 3 > 65
        ? ""
        : " | " + s.brand);
  const description =
    override?.description ||
    descriptions[route] ||
    (p ? productDescription(p) : undefined) ||
    (style
      ? style.text +
        " Compare " +
        style.name.toLowerCase() +
        " paper cup sizes, rim diameters and carton quantities for wholesale orders."
      : undefined) ||
    (c
      ? "Compare " +
        (guide?.heading || c.name).toLowerCase() +
        " from India by size, material and carton count. Request samples and bulk pricing from " +
        s.brand +
        "."
      : undefined) ||
    (a
      ? guide?.answer.split(/(?<=\.)\s/)[0] || a.body.split(/(?<=\.)\s/)[0]
      : undefined) ||
    title + " | " + s.brand;
  const image =
    style?.image ||
    p?.images[0] ||
    c?.image ||
    a?.image ||
    (s.hero === "/hero.webp" ? "/preview.jpg" : s.hero);
  return {
    title: heading,
    robots: noindex
      ? { index: false, follow: true }
      : { index: true, follow: true, "max-image-preview": "large" as const },
    twitter: {
      card: "summary_large_image",
      title: heading,
      description,
      images: [image],
    },
    description,
    alternates: { canonical: route },
    openGraph: {
      title: heading,
      description,
      url: route,
      type: a ? "article" : "website",
      siteName: s.brand,
      locale: "en_IN",
      images: [
        {
          url: image,
          alt: p?.name || c?.name || a?.title || s.brand + " food packaging",
        },
      ],
    },
  };
}
function urls(data: Site): Record<string, string> {
  return {
    ...links,
    ...Object.fromEntries([
      ...data.categories.map((c) => ["/category/" + c.id, c.name]),
      ...availableStyles(data.products).map((c) => [
        cupHref(c),
        c.name + " Paper Cups",
      ]),
      ...data.products.map((p) => ["/products/" + p.id, p.name]),
      ...data.article.map((a) => ["/resources/" + a.id, a.title]),
    ]),
  };
}
export default async function Page({ params, searchParams }: Props) {
  const {
      data,
      p,
      c,
      a,
      title,
      base,
      route,
      style,
      query,
      guide,
      filtered,
      noindex,
    } = await resolve(params, searchParams),
    s = data.settings;
  const category = c || data.categories.find((c) => c.name === p?.category);
  let crumbs = [
    ["/", "Home"],
    ...(p || c
      ? [["/products", "Products"]]
      : a
        ? [["/resources", "Resources"]]
        : []),
    ...((p || style) && category
      ? [["/category/" + category.id, category.name]]
      : []),
    [route, title],
  ];
  const pageId = origin + route + "#page";
  const faqPage = route === "/faq" && data.faq.length > 0;
  const answer = p ? productAnswer(p) : guide;
  const suggested = guide && guideLink(data, guide.related);
  const graph: object[] = [
    {
      "@type": "Organization",
      "@id": origin + "/#business",
      name: s.brand,
      telephone: s.phone
        ? s.phone
            .split(/[,/\n]+/)
            .map((n) => n.trim())
            .filter(Boolean)
            .map((n) => (/^\d{10}$/.test(n) ? "+91" + n : n))
        : undefined,
      email: s.email || undefined,
      address:
        s.address === "Ahmedabad, Gujarat, India"
          ? {
              "@type": "PostalAddress",
              addressLocality: "Ahmedabad",
              addressRegion: "Gujarat",
              addressCountry: "IN",
            }
          : s.address || undefined,
      sameAs: Object.values(s.social).length
        ? Object.values(s.social)
        : undefined,
      url: origin,
      logo: origin + (s.logo || "/mark.svg"),
    },
  ];
  graph.push({
    "@type": "WebSite",
    "@id": origin + "/#website",
    name: s.brand,
    url: origin,
    publisher: { "@id": origin + "/#business" },
  });
  const collection = !!c || route === "/products";
  graph.push({
    "@type": faqPage
      ? "FAQPage"
      : collection || route === "/resources"
        ? "CollectionPage"
        : route === "/about"
          ? "AboutPage"
          : route === "/contact"
            ? "ContactPage"
            : p
              ? "ItemPage"
              : "WebPage",
    "@id": pageId,
    url: origin + route,
    name: p ? productName(p) : pageTitles[route] || guide?.heading || title,
    isPartOf: { "@id": origin + "/#website" },
    inLanguage: "en",
    publisher: { "@id": origin + "/#business" },
    breadcrumb: base ? { "@id": origin + route + "#breadcrumbs" } : undefined,
    mainEntity: faqPage
      ? data.faq.map((x) => ({
          "@type": "Question",
          name: x.question,
          acceptedAnswer: { "@type": "Answer", text: x.answer },
        }))
      : p || a || (collection && !filtered)
        ? { "@id": origin + route + "#main" }
        : undefined,
  });
  if (collection && !filtered)
    graph.push({
      "@type": "ItemList",
      "@id": origin + route + "#main",
      name: title,
      itemListElement: data.products
        .filter((item) => inCollection(item, c?.name, style))
        .map((item, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: item.name,
          url: origin + "/products/" + item.id,
        })),
    });
  if (a)
    graph.push({
      "@type": "Article",
      "@id": origin + route + "#main",
      mainEntityOfPage: { "@id": pageId },
      author: { "@id": origin + "/#business" },
      headline: a.title,
      url: origin + route,
      image: origin + a.image,
      publisher: { "@id": origin + "/#business" },
    });
  if (base)
    graph.push({
      "@type": "BreadcrumbList",
      "@id": origin + route + "#breadcrumbs",
      itemListElement: crumbs.map(([href, name], i) => ({
        "@type": "ListItem",
        position: i + 1,
        name,
        item: origin + href,
      })),
    });
  if (p)
    graph.push({
      "@type": "Product",
      "@id": origin + route + "#main",
      mainEntityOfPage: { "@id": pageId },
      name: p.name,
      url: origin + route,
      description: p.description,
      image: p.images.map((x) => origin + x),
      category: p.category,
      material: p.specs.Material,
      sku: p.id,
      additionalProperty: Object.entries(p.specs)
        .filter(([key]) => key !== "Material")
        .map(([name, value]) => ({ "@type": "PropertyValue", name, value })),
    });
  const pages: Record<string, React.ReactNode> = {
    "/": <Home />,
    "/about": (
      <>
        <Intro />
        <Strengths />
        <Industries />
        <CTA />
      </>
    ),
    "/sustainability": (
      <>
        <Sustainability />
        <CTA />
      </>
    ),
    "/global-trade": (
      <>
        <Trade />
        <CTA />
      </>
    ),
    "/industries": (
      <>
        <Industries />
        <CTA />
      </>
    ),
    "/quality": (
      <>
        <Quality />
        <Strengths />
      </>
    ),
    "/faq": <FAQs />,
    "/catalogue": <Book />,
    "/quote": <Enquiry type="Quote" />,
    "/samples": <Enquiry type="Samples" />,
    "/contact": (
      <>
        <div className="wrap">
          <p>{[s.email, s.phone, s.address].filter(Boolean).join(" · ")}</p>
          {s.whatsapp && (
            <a className="textlink" href={"https://wa.me/" + s.whatsapp}>
              WhatsApp Enquiry
            </a>
          )}
        </div>
        <Enquiry
          type={query.request === "catalogue" ? "Catalogue" : "Contact"}
        />
      </>
    ),
    "/resources": (
      <div className="cards wrap resources">
        {data.article.map((x) => (
          <Link key={x.id} href={"/resources/" + x.id}>
            <img loading="lazy" decoding="async" src={x.image} alt="" />
            <h2 className="subhead">{x.title}</h2>
            <p>{x.body.split("\n")[0]}</p>
          </Link>
        ))}
      </div>
    ),
    "/privacy": (
      <article className="prose">
        <h2>Information we collect</h2>
        <p>
          {s.brand} stores the business contact details, product selections and
          messages you submit to handle enquiries, prepare quotations and
          coordinate samples. Only enter information relevant to your request.
        </p>
        <h2>Storage and communications</h2>
        <p>
          Authorised staff can review requests. Infrastructure and email
          providers may process data to support this service. Your browser
          stores the enquiry basket locally. Admin sessions use a sign-in cookie
          that expires after eight hours. Your cookie choice and enquiry list
          stay on this device until you clear them or change your selection.
        </p>
        <p>
          If you allow analytics, we record page views and actions such as
          catalogue downloads. Where configured, Google Analytics or Google Tag
          Manager may use cookies and process device and usage data. Use Cookie
          settings in the footer to change your choice.
        </p>
        <h2>Security and retention</h2>
        <p>
          We count requests using a hashed network identifier to limit spam. We
          also record technical errors to keep the site working. Hosting
          providers may keep access logs. Enquiries and correspondence are
          stored for follow-up and business records. Contact us to ask about
          retention for your request.
        </p>
        <h2>Your choices</h2>
        <p>
          Newsletter subscriptions are separate. To unsubscribe, request access,
          correction or deletion, or ask about retention, use the{" "}
          <Link href="/contact">contact form</Link> with the email address used
          for the request.
        </p>
      </article>
    ),
    "/terms": (
      <article className="prose">
        <h2>Catalogue use</h2>
        <p>
          Images and animated profiles illustrate product families.
          Availability, dimensions, compatibility, packing, performance and
          documentation must be confirmed for each order and destination.
          Evaluate a sample under the intended conditions.
        </p>
        <h2>Trade enquiries</h2>
        <p>
          Submitting a quote or sample request starts a discussion. A reference
          number confirms receipt only. Pricing, freight, delivery, inspection
          and returns depend on a separate written agreement. Contact us with
          your reference to correct an enquiry.
        </p>
        <h2>Using this site</h2>
        <p>
          Submit accurate details for your business and only share information
          you have permission to provide. Do not send unsolicited promotions or
          interfere with the site. For questions about these terms,{" "}
          <Link href="/contact">contact our team</Link>.
        </p>
      </article>
    ),
    "/sitemap": (
      <div className="wrap sitemap">
        {Object.entries(urls(data)).map(([k, v]) => (
          <Link key={k} href={k}>
            {v}
          </Link>
        ))}
      </div>
    ),
  };
  const help = answer && !noindex && (
    <section className="buyerAnswer wrap" aria-labelledby="buyer-question">
      <div>
        <h2 id="buyer-question">{answer.question}</h2>
        <p>{answer.answer}</p>
      </div>
      <div className="buyerLinks">
        {guide && suggested && <Link href={guide.related}>{suggested}</Link>}
        {p && category && (
          <Link href={"/category/" + category.id}>
            Compare {category.name.toLowerCase()}
          </Link>
        )}
        {p && (
          <Link href="/resources/sample-checklist">How to test a sample</Link>
        )}
        {route !== "/quote" && guide?.related !== "/quote" && (
          <Link href="/quote">Request a bulk quote</Link>
        )}
      </div>
    </section>
  );
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": graph,
          }).replace(/</g, "\\u003c"),
        }}
      />
      {!!base && (
        <div className="pagehead wrap">
          <div role="navigation" aria-label="Breadcrumb" className="crumbs">
            {crumbs.map(([h, l], i) => (
              <span key={h}>
                {i > 0 ? " / " : ""}
                {h === route ? l : <Link href={h}>{l}</Link>}
              </span>
            ))}
          </div>
          {!p && (
            <h1>
              {query.request === "catalogue" && base === "contact"
                ? "Request updated catalogue"
                : a?.title || guide?.heading || title}
            </h1>
          )}
          {c && <p>{style?.text || c.description}</p>}
          {route === "/products" && (
            <p>
              Browse paper cups, bagasse plates, hinged boxes and meal trays
              from India. Compare dimensions and carton quantities before
              requesting a quote.
            </p>
          )}
        </div>
      )}
      {p ? (
        <Detail key={p.id} p={p}>
          {help}
        </Detail>
      ) : base === "products" || c ? (
        <Catalog
          key={route + (query.q || "")}
          style={style}
          category={c}
          initial={typeof query.q === "string" ? query.q : ""}
        />
      ) : a ? (
        <article className="wrap pair articlePage">
          <img src={a.image} alt={a.title} />
          <div>
            {a.body.split("\n\n").map((t, i) => (
              <p key={i}>{t}</p>
            ))}
            <Link href="/products" className="btn">
              Explore products
            </Link>
          </div>
        </article>
      ) : (
        pages[route]
      )}
      {!p && help}
    </>
  );
}
