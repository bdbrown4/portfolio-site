import type { GetServerSideProps } from "next";

/** Root paths owned by the agent gateway (src/server/agent/gateway.ts). */
const AGENT_PATHS = ["/llms.txt", "/.well-known", "/mcp", "/a2a", "/webmcp.js", "/health"];

const isAgentPath = (pathname: string) => {
  // i18n can normalize the path with a locale prefix; compare without it.
  const path = pathname.replace(/^\/[a-z]{2}(?=\/|$)/, "") || "/";
  return AGENT_PATHS.some((owned) => path === owned || path.startsWith(`${owned}/`));
};

// Nothing to render: this page exists only so the agent gateway answers at the
// site root, where agents look for /llms.txt and /.well-known documents.
export default function AgentSurface() {
  return null;
}

export const getServerSideProps: GetServerSideProps = async ({ req, res }) => {
  const pathname = new URL(req.url ?? "/", `http://${req.headers.host}`).pathname;
  if (!isAgentPath(pathname)) return { notFound: true };

  const [{ gateway }, { toWebRequest, writeWebResponse }] = await Promise.all([
    import("~/server/agent/gateway"),
    import("@bdbrown4/agentgate"),
  ]);
  await writeWebResponse(await gateway.handle(await toWebRequest(req)), res);
  return { props: {} };
};
