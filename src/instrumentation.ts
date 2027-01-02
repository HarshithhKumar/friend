import type { Instrumentation } from "next";

// Emit structured server errors to the hosting runtime log, without logging
// raw URLs, headers, cookies, request bodies, exception messages or stack traces.
export const onRequestError: Instrumentation.onRequestError = (_error, request, context) => {
  console.error(JSON.stringify({
    event: "pullup.request_error",
    method: request.method,
    route: context.routePath,
    routeType: context.routeType,
    router: context.routerKind,
  }));
};
