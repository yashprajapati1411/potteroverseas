"use client";
import { useEffect } from "react";
import { report } from "./telemetry";
export default function PageError({ retry }: { retry: () => void }) {
  useEffect(() => {
    report("render_error");
  }, []);
  return (
    <section className="pagehead pad">
      <h1>We couldn’t load this page</h1>
      <p>Try loading the page again or return to the catalogue.</p>
      <div className="row">
        <button className="btn" onClick={retry}>
          Try again
        </button>
        <a className="textlink" href="/products">
          Browse products
        </a>
      </div>
    </section>
  );
}
