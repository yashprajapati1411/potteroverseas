import { NextResponse, type NextRequest } from "next/server";
import { origin } from "./lib/seo";

export function proxy(request: NextRequest) {
  const host = request.headers.get("host") || "";
  const local = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(host);
  const protocol =
    request.headers.get("x-forwarded-proto")?.split(",")[0].trim() ||
    request.nextUrl.protocol.replace(":", "");
  if (process.env.NODE_ENV === "production" && !local && protocol !== "https") {
    const destination = new URL(origin);
    destination.protocol = "https:";
    destination.pathname = request.nextUrl.pathname;
    destination.search = request.nextUrl.search;
    return NextResponse.redirect(destination, 308);
  }
  return NextResponse.next();
}
