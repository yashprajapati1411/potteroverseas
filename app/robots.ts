import { origin } from "@/lib/seo";
import type { MetadataRoute } from "next";
export const dynamic = "force-dynamic";

// Keep the same restrictions in each group. Named bots may ignore wildcard rules.
const crawlers = [
  "OAI-SearchBot",
  "GPTBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "GoogleOther",
  "Google-CloudVertexBot",
  "Googlebot",
  "bingbot",
  "Applebot",
  "Applebot-Extended",
  "Meta-ExternalAgent",
  "Meta-ExternalFetcher",
  "FacebookBot",
  "Amazonbot",
  "Bytespider",
  "CCBot",
  "cohere-ai",
  "Cohere-Training-Data-Crawler",
  "DuckAssistBot",
  "YouBot",
  "MistralAI-User",
  "AI2Bot",
  "Ai2Bot-Dolma",
  "Diffbot",
  "Omgili",
  "Omgilibot",
  "PetalBot",
  "YandexAdditionalBot",
  "anthropic-ai",
  "Claude-Web",
  "Webzio-Extended",
  "VelenPublicWebCrawler",
];
export default function robots(): MetadataRoute.Robots {
  const policy = { allow: ["/", "/api/files/"], disallow: ["/admin", "/api/"] };
  return {
    rules: [
      { userAgent: "*", ...policy },
      { userAgent: crawlers, ...policy },
    ],
    sitemap: origin + "/sitemap.xml",
  };
}
