import "@fontsource-variable/roboto/index.css";
import "@fontsource-variable/manrope/index.css";
import "./site.css";
import "./roast.css";
import { origin } from "@/lib/seo";
import { site } from "@/lib/db";
import { Shell } from "./shell";
import type { Metadata } from "next";
export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  metadataBase: new URL(origin),
  icons: {
    icon: [
      { url: "/favicon.png", sizes: "48x48", type: "image/png" },
      { url: "/mark.svg", type: "image/svg+xml", sizes: "any" },
    ],
    apple: "/apple-touch-icon.png",
  },
  verification: { google: process.env.GOOGLE_VERIFICATION },
};
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Public stream already associated with the live site's GTM container.
  // Keep previews and local builds isolated unless explicitly configured.
  const id = (
    process.env.GA_ID?.trim() ||
    process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() ||
    (process.env.VERCEL_ENV === "production" ? "G-5ZEKNBYPQC" : "")
  ).toUpperCase();
  const data = await site();
  const { settings: s } = data;
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      style={
        {
          "--green": s.forest === "#103f31" ? "#9f5948" : s.forest,
          ...(s.heading === "Manrope"
            ? { "--serif": '"Manrope Variable", sans-serif' }
            : {}),
        } as React.CSSProperties
      }
    >
      <body>
        <Shell
          data={data}
          ga={
            /^G-[A-Z0-9]{4,20}$/.test(id) && !/^G-X+$/.test(id) ? id : undefined
          }
          gtm={
            /^GTM-[A-Z0-9]{4,20}$/.test(process.env.GTM_ID || "")
              ? process.env.GTM_ID
              : undefined
          }
        >
          {children}
        </Shell>
      </body>
    </html>
  );
}
