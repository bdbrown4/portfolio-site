import type { GetServerSideProps } from "next";

// Nothing to render: this page exists only so the agent gateway answers at the
// site root, where agents look for /llms.txt and /.well-known documents.
export default function AgentSurface() {
  return null;
}

export const getServerSideProps: GetServerSideProps = async ({ req, res }) => {
  // Match the SDK's registered routes, including the two MCP connection card paths.
  const { gateway, default: handleAgent } = await import("~/server/agent/handler");
  if (!gateway.matchesPath(req.url ?? "/")) return { notFound: true };
  await handleAgent(req, res);
  return { props: {} };
};
