// Use the same public origin in generated homepage links and gateway responses.
export const siteOrigin = new URL(process.env.AGENT_SITE_URL ??
  (process.env.VERCEL_ENV === "preview" && process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "https://portfolio-site-bdbrown4.vercel.app")).origin;
