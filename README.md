# portfolio-site

Welcome to my portfolio website!

🌐 **Live site:** [https://portfolio-site-bdbrown4.vercel.app](https://portfolio-site-bdbrown4.vercel.app)

## Tech Stack

This is a [T3 Stack](https://create.t3.gg/) project bootstrapped with `create-t3-app`.

- [Next.js](https://nextjs.org)
- [Tailwind CSS](https://tailwindcss.com)
- [tRPC](https://trpc.io)

## Deployment

This site is deployed on [Vercel](https://vercel.com).

## Featured project

[AgentGate](https://bdbrown4.github.io/agentgate/) powers the portfolio's
agent tools. The [homepage feature](https://portfolio-site-bdbrown4.vercel.app/#agentgate),
project list, MCP resource and A2A reply use the same project record.
The illustration is adapted from the [AgentGate docs](https://github.com/bdbrown4/agentgate/blob/v3.7.0/site/architecture.mjs).

## Agent access

Use the [connection guide](https://portfolio-site-bdbrown4.vercel.app/agents)
or connect directly to `https://portfolio-site-bdbrown4.vercel.app/mcp`.
All five tools are public and read-only.

- `list_projects`, `list_skills` and `get_contact_links` read portfolio content.
- `get_blog_posts` and `search_blog` read the blog's public RSS feed.
- Compatible browsers load `/webmcp.js` to use those same tools.
- `/a2a` answers questions about Ben's work and links to AgentGate's playground.

The homepage advertises these services through HTML links and an HTTP Link
header. The connection card lives at `/mcp/server-card` and
`/.well-known/mcp/server-card.json`. The separate tool card lives at
`/.well-known/mcp-server-card.json`.

The gateway is defined in `src/server/agent/gateway.ts` and served by the
catch-all page `src/pages/[...path].ts`.

## Verify a deployment

Use Node 22.6 or newer in the 22.x series. Set `AGENT_SITE_URL` to the
public origin at build time and runtime when serving a different domain or
running locally. For a local build use `http://localhost:3000`. After
starting the site, run `npm run test:agents` with that same origin. It
checks the rendered homepage, both cards, a same-origin MCP request and
an A2A question. For discovery alone, run the installed SDK's Doctor.

```sh
npx agentgate doctor https://portfolio-site-bdbrown4.vercel.app/ --domain-root
```
