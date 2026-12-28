export function register() {
  // Compatibility bridge for the temporary misspelled Vercel variable.
  // Keep the canonical STEEL_CONTROL_SECRET as the preferred name.
  if (!process.env.STEEL_CONTROL_SECRET?.trim() && process.env.STELL_CONTROL_SECRET?.trim()) {
    process.env.STEEL_CONTROL_SECRET = process.env.STELL_CONTROL_SECRET;
  }
}

export const onRequestError: import("next").Instrumentation.onRequestError = (error, _request, context) => {
  console.error("[GEM server request error]", {
    digest: error && typeof error === "object" && "digest" in error && typeof error.digest === "string" ? error.digest : null,
    route: context.routePath,
    routeType: context.routeType,
    deploymentId: process.env.NEXT_PUBLIC_GEM_DEPLOYMENT_ID || "local",
    // Next server request errors do not provide a React component stack.
    componentStack: null,
  });
};
