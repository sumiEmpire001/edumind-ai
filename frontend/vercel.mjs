import process from "node:process";
import { deploymentEnv, routes } from "@vercel/config/v1";

function backendOrigin() {
  const configured = process.env.EDUMIND_API_ORIGIN;
  if (!configured) throw new Error("Set EDUMIND_API_ORIGIN for this Vercel environment.");
  const url = new URL(configured);
  if (url.protocol !== "https:" || url.origin !== configured) {
    throw new Error("EDUMIND_API_ORIGIN must be an HTTPS origin without a trailing slash.");
  }
  return url.origin;
}

const protection = process.env.VERCEL_ENV === "preview"
  ? { requestHeaders: { "x-vercel-protection-bypass": deploymentEnv("EDUMIND_API_PREVIEW_BYPASS") } }
  : undefined;

export const config = {
  buildCommand: "npm run build",
  outputDirectory: "dist",
  rewrites: [
    routes.rewrite("/api/v1/(.*)", `${backendOrigin()}/api/v1/$1`, protection),
    { source: "/(.*)", destination: "/index.html" },
  ],
  headers: [{
    source: "/(.*)",
    headers: [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "X-Frame-Options", value: "DENY" },
    ],
  }],
};
