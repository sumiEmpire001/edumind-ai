function backendOrigin() {
  const configured = process.env.EDUMIND_API_ORIGIN;
  if (!configured) throw new Error("Set EDUMIND_API_ORIGIN for this Vercel environment.");
  const url = new URL(configured);
  if (url.protocol !== "https:" || url.origin !== configured) {
    throw new Error("EDUMIND_API_ORIGIN must be an HTTPS origin without a trailing slash.");
  }
  return url.origin;
}

export const config = {
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "rewrites": [
    {
      "source": "/api/v1/:path*",
      "destination": `${backendOrigin()}/api/v1/:path*`
    },
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ],
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "X-Content-Type-Options",
          "value": "nosniff"
        },
        {
          "key": "Referrer-Policy",
          "value": "strict-origin-when-cross-origin"
        },
        {
          "key": "X-Frame-Options",
          "value": "DENY"
        }
      ]
    }
  ]
};
