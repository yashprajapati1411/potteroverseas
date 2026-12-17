import type { Instrumentation } from "next";

// Log the route template and digest only. Never include headers, query strings or payloads.
export const onRequestError: Instrumentation.onRequestError = (
  error,
  _request,
  context,
) => {
  console.error(
    JSON.stringify({
      event: "server_error",
      route: context.routePath,
      kind: context.routeType,
      digest:
        error instanceof Error &&
        "digest" in error &&
        typeof error.digest === "string"
          ? error.digest
          : undefined,
      time: new Date().toISOString(),
    }),
  );
};
