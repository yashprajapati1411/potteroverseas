"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle, Trash2 } from "lucide-react";
import { phonePattern, units, type Item } from "@/lib/catalogue";
import { useShop, track } from "./shell";
export function Enquiry({
  type,
}: {
  type: "Quote" | "Samples" | "Contact" | "Catalogue";
}) {
  const { items, setItems, products, add, settings: s } = useShop();
  const [pending, set] = useState(false),
    [error, fail] = useState(""),
    [salesPending, showPending] = useState(false),
    [ref, success] = useState("");
  const basket = ["Quote", "Samples"].includes(type);
  function change(index: number, extra: Partial<Item>) {
    setItems(items.map((it, i) => (i === index ? { ...it, ...extra } : it)));
  }
  const fields: Record<string, string> = {
    name: "Full name",
    company: "Company name",
    email: "Business email",
    country: "Country",
    phone: "Contact number",
    whatsapp: "WhatsApp number",
    port: "Destination port",
    terms: "Preferred Incoterms",
    packaging: "Packaging requirements",
    label: "Private-label requirements",
    date: "Target delivery date",
  };
  if (ref)
    return (
      <section className="pad success">
        <CheckCircle />
        <h2>Enquiry received</h2>
        <p>
          Keep reference <strong>{ref}</strong> for your correspondence with{" "}
          {s.brand}.
        </p>
        {salesPending && (
          <p role="status">
            Your request is saved. The email notification to our sales team is
            pending. For urgent enquiries, email{" "}
            <a
              className="textlink"
              href={
                "mailto:contact@potteroverseas.com?subject=" +
                encodeURIComponent("Enquiry " + ref)
              }
            >
              contact@potteroverseas.com
            </a>{" "}
            with your reference.
          </p>
        )}
        <Link className="btn" href="/products">
          Browse products <ArrowRight />
        </Link>
      </section>
    );
  return (
    <form
      className="wrap enquiry"
      onSubmit={async (e) => {
        e.preventDefault();
        set(true);
        fail("");
        const payload = {
          ...Object.fromEntries(new FormData(e.currentTarget)),
          type,
          items: basket
            ? items.map((i) => ({
                ...i,
                sample: type === "Samples" || i.sample,
              }))
            : [],
        };
        try {
          const r = await fetch("/api/enquiry", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(payload),
            }),
            json = await r.json();
          if (!r.ok) fail(json.error);
          else {
            showPending(json.salesPending === true);
            success(json.ref);
            if (basket) setItems([]);
            if (json.ref) {
              track(type === "Samples" ? "sample_request" : "enquiry_submission");
              if (type === "Quote") track("quote_request");
              if (type === "Contact") track("contact_form_submit");
            }
            window.scrollTo(0, 0);
          }
        } catch {
          fail(
            "Unable to confirm your request. Check your connection and retry.",
          );
        } finally {
          set(false);
        }
      }}
    >
      <input
        name="website"
        aria-hidden="true"
        tabIndex={-1}
        autoComplete="off"
        className="trap"
      />
      {basket && (
        <div className="order">
          <div className="spread">
            <h2>Enquiry basket</h2>
            <Link href="/products" className="textlink">
              Browse products <ArrowRight />
            </Link>
          </div>
          {items.map((it, i) => {
            let p = products.find((p) => p.id === it.id);
            return (
              p && (
                <div className="orderItem" key={it.id + i}>
                  <img src={p.images[0]} alt="" />
                  <div>
                    <strong>{p.name}</strong>
                    {!!p.variants.length && (
                      <select
                        aria-label="Variant"
                        value={it.variant}
                        onChange={(e) => change(i, { variant: e.target.value })}
                      >
                        {p.variants.map((v) => (
                          <option key={v}>{v}</option>
                        ))}
                      </select>
                    )}
                    <input
                      aria-label="Customisation"
                      maxLength={500}
                      placeholder="Customisation notes"
                      value={it.custom}
                      onChange={(e) => change(i, { custom: e.target.value })}
                    />
                  </div>
                  <label>
                    Quantity
                    <input
                      type="number"
                      min="1"
                      max="999999999"
                      required
                      value={it.quantity || ""}
                      onChange={(e) =>
                        change(i, { quantity: Number(e.target.value) })
                      }
                    />
                  </label>
                  <label>
                    Unit
                    <select
                      value={it.unit}
                      onChange={(e) =>
                        change(i, { unit: e.target.value as Item["unit"] })
                      }
                    >
                      {units.map((u) => (
                        <option key={u}>{u}</option>
                      ))}
                    </select>
                  </label>
                  <label className="check">
                    <input
                      type="checkbox"
                      checked={type === "Samples" || it.sample}
                      disabled={type === "Samples"}
                      onChange={(e) => change(i, { sample: e.target.checked })}
                    />
                    Sample
                  </label>
                  <button
                    type="button"
                    aria-label={"Remove " + p.name}
                    onClick={() => setItems(items.filter((_, n) => n !== i))}
                  >
                    <Trash2 />
                  </button>
                </div>
              )
            );
          })}
          <label>
            Add a product
            <select
              value=""
              onChange={(e) => {
                let p = products.find((p) => p.id === e.target.value);
                if (p) add(p, p.variants[0], type === "Samples");
              }}
            >
              <option value="">Choose from the catalogue</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}
      <h2>Business details</h2>
      <div className="fields">
        {Object.entries(fields).map(([k, v], i) => (
          <label key={k} hidden={!basket && i > 5}>
            {v}
            {i < 5 ? " *" : ""}
            <input
              required={i < 5}
              autoComplete={k === "phone" ? "tel" : undefined}
              pattern={k === "phone" ? phonePattern : undefined}
              title={
                k === "phone"
                  ? "Enter 7 to 15 digits, including your country code"
                  : undefined
              }
              placeholder={
                k === "phone" ? "Include your country code" : undefined
              }
              maxLength={
                k === "phone" ? 32 : k === "email" ? 254 : i < 4 ? 250 : 500
              }
              type={
                k === "phone" || k === "whatsapp"
                  ? "tel"
                  : k === "date" || k === "email"
                    ? k
                    : "text"
              }
              name={k}
            />
          </label>
        ))}
      </div>
      <label>
        {basket ? "Additional requirements" : "Message"}
        <textarea
          name="message"
          rows={5}
          maxLength={4000}
          required={type !== "Catalogue" && (!basket || !items.length)}
          placeholder={
            type === "Catalogue"
              ? "Which collections interest you?"
              : "Describe your order or question"
          }
        />
      </label>
      <p>
        We use your information to respond to this request. Read our{" "}
        <Link className="textlink" href="/privacy">
          Privacy Policy
        </Link>
        .
      </p>
      <p role="alert">{error}</p>
      <button className="btn" disabled={pending}>
        {pending
          ? "Submitting…"
          : type === "Samples"
            ? "Request Samples"
            : "Send Enquiry"}
        <ArrowRight />
      </button>
    </form>
  );
}
