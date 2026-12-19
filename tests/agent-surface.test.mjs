import assert from "node:assert/strict";
import test from "node:test";

const origin = new URL(process.env.AGENT_SITE_URL ?? "http://localhost:3000").origin;

/** @param {string} path */
async function read(path) {
  const response = await fetch(origin + path);
  assert.equal(response.status, 200, path);
  return response;
}

/** @param {string} path @param {string} method @param {object} params */
async function rpc(path, method, params) {
  const response = await fetch(origin + path, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
      Origin: origin,
    },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
  });
  assert.equal(response.status, 200, method);
  const body = await response.json();
  assert.equal(body.error, undefined);
  return body.result;
}

test("homepage renders the feature and the public MCP URL before hydration", async () => {
  const response = await read("/");
  assert.match(response.headers.get("link") ?? "", /<\/mcp>; rel="mcp"/);
  const html = await response.text();
  assert.match(html, /<section id="agentgate".*?AgentGate.*?agentgate\/playground\//s);
  assert.ok(html.includes(">" + origin + "/mcp</a>"));
});

test("both connection cards point to the portfolio server", async () => {
  const card = await (await read("/mcp/server-card")).json();
  assert.equal(card.remotes[0].url, origin + "/mcp");
  const alias = await (await read("/.well-known/mcp/server-card.json")).json();
  assert.deepEqual(alias, card);
});

test("a same-origin client can discover and read the featured project", async () => {
  const { tools } = await rpc("/mcp", "tools/list", {});
  assert.equal(tools.length, 5);
  for (const tool of tools) assert.equal(tool.annotations.readOnlyHint, true);
  const result = await rpc("/mcp", "tools/call", { name: "list_projects", arguments: {} });
  const { projects } = result.structuredContent;
  assert.equal(projects[0].title, "AgentGate");
  assert.equal(projects[0].featured, true);
  assert.equal(projects[0].repoUrl, "https://github.com/bdbrown4/agentgate");
  assert.deepEqual(JSON.parse(result.content[0].text), projects);
});

test("A2A can point visitors to the AgentGate playground", async () => {
  const result = await rpc("/a2a", "message/send", {
    message: {
      kind: "message", role: "user", messageId: crypto.randomUUID(),
      parts: [{ kind: "text", text: "Where can I try AgentGate?" }],
    },
  });
  assert.match(result.parts[0].text, /bdbrown4\.github\.io\/agentgate\/playground\//);
});
