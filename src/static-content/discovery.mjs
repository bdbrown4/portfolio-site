// The static homepage and its HTTP Link header advertise the same routes.
export const discovery = [
  { rel: "mcp", url: "/mcp" },
  { rel: "a2a", url: "/a2a" },
  { rel: "ai-catalog", url: "/.well-known/ai-catalog.json", type: "application/ai-catalog+json" },
  { rel: "llms-txt", url: "/llms.txt", type: "text/markdown" },
  { rel: "service-doc", url: "/agents", type: "text/html" },
  { rel: "service-doc", url: "/agents.md", type: "text/markdown" },
];
