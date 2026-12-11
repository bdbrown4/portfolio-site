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

## Agent surface

The site speaks to AI agents through [agentgate](https://github.com/bdbrown4/agentgate):

- `/llms.txt`, `/.well-known/ai-catalog.json`, `/.well-known/agent-card.json`,
  `/.well-known/mcp-server-card.json` - discovery documents at the site root
- `/mcp` - MCP tools: `list_projects`, `list_skills`, `get_blog_posts`,
  `search_blog`, `get_contact_links`
- `/a2a` - an A2A agent that answers questions about Ben's work
- `/webmcp.js` - the same tools for in-browser agents
- `/health` - liveness

The gateway is defined in `src/server/agent/gateway.ts` and served by the
catch-all page `src/pages/[...path].ts`.
