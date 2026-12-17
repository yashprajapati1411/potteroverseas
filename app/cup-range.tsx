"use client";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useShop } from "./shell";
import { availableStyles, cupHref, type CupStyle } from "@/lib/cups";

export function CupRange({
  compact = false,
  active,
}: {
  compact?: boolean;
  active?: CupStyle;
}) {
  const { products } = useShop(),
    styles = availableStyles(products);
  if (!styles.length) return null;
  return (
    <section
      className={compact ? "cupRange compact" : "cupRange wrap"}
      aria-label="Paper cup styles"
    >
      {!compact && (
        <div className="spread">
          <h2>Paper cups</h2>
          <Link href="/category/paper-cups" className="textlink">
            All paper cups <ArrowUpRight />
          </Link>
        </div>
      )}
      {compact && <h2 className="srOnly">Choose a paper cup style</h2>}
      <div className="cupChoices">
        {styles.map((s) => (
          <Link
            key={s.slug}
            aria-current={active?.slug === s.slug ? "page" : undefined}
            href={cupHref(s)}
          >
            <div className="cupImage">
              <img
                src={s.image}
                alt=""
                width="600"
                height="600"
                loading={compact ? "eager" : "lazy"}
              />
            </div>
            <div>
              <h3>
                {s.name} <ArrowUpRight />
              </h3>
              {!compact && <p>{s.text}</p>}
            </div>
          </Link>
        ))}
      </div>
      {compact && (
        <div className="row cupLinks">
          {active && (
            <Link href="/category/paper-cups">View all drink cups</Link>
          )}
          {products.some(
            (p) =>
              p.category === "Paper Cups" &&
              p.specs["Cup style"] === "Ice Cream",
          ) && (
            <Link href="/products?q=ice%20cream">
              Looking for ice cream cups?
            </Link>
          )}
        </div>
      )}
    </section>
  );
}
