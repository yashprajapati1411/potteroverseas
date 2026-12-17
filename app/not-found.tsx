import Link from "next/link";
export const metadata = {
  title: "Page not found | Potter Overseas",
  description:
    "Find current packaging products in the Potter Overseas catalogue or return to the homepage.",
  robots: { index: false, follow: true },
};
export default function Missing() {
  return (
    <section className="pagehead pad">
      <span className="eyebrow">Error 404</span>
      <h1>Page not found</h1>
      <p>
        This page may have moved. Browse the current catalogue or return home.
      </p>
      <div className="row">
        <Link href="/products" className="btn">
          Browse products
        </Link>
        <Link href="/" className="textlink">
          Return home
        </Link>
      </div>
    </section>
  );
}
