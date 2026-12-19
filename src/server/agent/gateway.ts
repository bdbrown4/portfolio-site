import { createAgentGateway } from "@bdbrown4/agentgate";
import { BLOG_HOME_URL, getRecentBlogPosts } from "~/server/blog-feed";
import { agentGateProject, projects } from "~/components/projects.component";
import { skills } from "~/components/skills.component";
import { siteOrigin as SITE_URL } from "./site";

const GITHUB_URL = "https://github.com/bdbrown4";

const INTRO =
  "Ben Brown is a full-stack developer and AI researcher in Mentor, Ohio - from RAG pipelines and agentic systems to novel graph neural network architectures for relational reasoning.";

const contactLinks = [
  { label: "GitHub", url: GITHUB_URL },
  { label: "LinkedIn", url: "https://www.linkedin.com/in/bdbrown4/" },
  { label: "Blog", url: BLOG_HOME_URL },
];

const readOnly = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
};

// Older MCP clients read the text array. WebMCP receives the named list directly.
function listResult(
  field: "projects" | "skills" | "posts" | "links",
  entries: readonly unknown[],
  emptyMessage?: string,
) {
  return {
    structuredContent: { [field]: entries },
    content: [
      {
        type: "text",
        text: !entries.length && emptyMessage ? emptyMessage : JSON.stringify(entries),
      },
    ],
  };
}

const message = (text: string) => ({
  kind: "message",
  messageId: crypto.randomUUID(),
  role: "agent",
  parts: [{ kind: "text", text }],
});

export const gateway = createAgentGateway({
  site: {
    name: "Ben Brown - Portfolio",
    url: SITE_URL,
    description: `${INTRO} Explore AgentGate, his other projects, skills, writing and contact links.`,
  },
  auth: { required: false },
  rateLimit: { windowMs: 60_000, max: 120, trustProxy: process.env.VERCEL === "1" },
  // Public discovery documents allow CORS. The MCP origin gate requires an
  // exact browser origin when Next forwards a request over its internal port.
  cors: { origins: ["*", SITE_URL] },
  onEvent: (event) => console.log(JSON.stringify(event)),
  guides: {
    agents: true,
    agentsMarkdown: true,
    llmsTxt: true,
    facts: [
      {
        title: "Featured project",
        body: `AgentGate powers this portfolio. Read the SDK documentation at ${agentGateProject.docsUrl}`,
      },
    ],
  },
  webMcp: { credentials: "omit", result: "structured" },
  aiCatalog: {
    entries: [
      {
        identifier: `urn:air:${new URL(SITE_URL).hostname}:portfolio:webmcp`,
        displayName: "Portfolio WebMCP tools",
        description: "Read projects, skills, blog posts and contact links in a compatible browser.",
        type: "text/javascript",
        url: new URL("/webmcp.js", SITE_URL).href,
      },
    ],
  },

  mcp: {
    serverInfo: { name: "ben-brown-portfolio", version: "1.0.0" },
    instructions:
      "Use list_projects for AgentGate and other projects, list_skills for experience, get_blog_posts or search_blog for writing, and get_contact_links to reach Ben. All tools are public and read-only.",
    tools: [
      {
        name: "list_projects",
        public: true,
        annotations: readOnly,
        description:
          "List Ben's projects with AgentGate first, including descriptions, tags and links.",
        inputSchema: { type: "object", properties: {} },
        handler: () => listResult("projects", projects),
      },
      {
        name: "list_skills",
        public: true,
        annotations: readOnly,
        description: "List Ben's AI and engineering skills with descriptions.",
        inputSchema: { type: "object", properties: {} },
        handler: () => listResult("skills", skills),
      },
      {
        name: "get_blog_posts",
        public: true,
        annotations: { ...readOnly, openWorldHint: true },
        description: `Recent posts from Ben's blog (${BLOG_HOME_URL}), newest first.`,
        inputSchema: {
          type: "object",
          properties: {
            limit: { type: "integer", minimum: 1, maximum: 20, default: 5 },
          },
        },
        handler: async (args: { limit?: number }) =>
          listResult("posts", await getRecentBlogPosts(args.limit ?? 5)),
      },
      {
        name: "search_blog",
        public: true,
        annotations: { ...readOnly, openWorldHint: true },
        description:
          "Find blog posts by title or description and return their links.",
        inputSchema: {
          type: "object",
          properties: {
            query: { type: "string", minLength: 1 },
            limit: { type: "integer", minimum: 1, maximum: 20, default: 5 },
          },
          required: ["query"],
        },
        handler: async (args: { query: string; limit?: number }) => {
          const query = args.query.toLowerCase();
          const posts = await getRecentBlogPosts(50);
          const matches = posts
            .filter(
              (post) =>
                post.title.toLowerCase().includes(query) ||
                post.description.toLowerCase().includes(query),
            )
            .slice(0, args.limit ?? 5);
          return listResult("posts", matches, `No posts matched "${args.query}".`);
        },
      },
      {
        name: "get_contact_links",
        public: true,
        annotations: readOnly,
        description: "Find Ben on GitHub, LinkedIn and his blog.",
        inputSchema: { type: "object", properties: {} },
        handler: () => listResult("links", contactLinks),
      },
    ],
    resources: [
      {
        uri: "portfolio://about",
        name: "About Ben",
        description: "One-paragraph introduction.",
        mimeType: "text/plain",
        read: () => ({
          contents: [{ uri: "portfolio://about", mimeType: "text/plain", text: INTRO }],
        }),
      },
      {
        uri: "portfolio://projects",
        name: "Projects",
        description: "Every project with links.",
        mimeType: "application/json",
        read: () => ({
          contents: [
            {
              uri: "portfolio://projects",
              mimeType: "application/json",
              text: JSON.stringify(projects, null, 2),
            },
          ],
        }),
      },
    ],
    prompts: [
      {
        name: "portfolio_overview",
        description: "Ask Ben's agent for a tour of the portfolio.",
        get: () => ({
          messages: [
            {
              role: "user",
              content: {
                type: "text",
                text: "Summarize Ben's projects, skills and latest writing, with links.",
              },
            },
          ],
        }),
      },
    ],
  },

  a2a: {
    public: true,
    provider: { organization: "Ben Brown", url: SITE_URL },
    documentationUrl: new URL("/agents", SITE_URL).href,
    skills: [
      {
        id: "portfolio",
        name: "Portfolio Q&A",
        description:
          "Answer questions about Ben's projects, skills, writing and contact links.",
        tags: ["portfolio", "agentgate", "developer", "ai-research"],
        examples: [
          "Where can I try AgentGate?",
          "What has Ben built?",
          "What are his strongest skills?",
          "What did he write about recently?",
        ],
      },
    ],
    onMessage: async (msg) => {
      const text = msg.parts
        .filter((part) => part.kind === "text" && part.text)
        .map((part) => part.text)
        .join(" ")
        .toLowerCase();

      if (/\bagent\s*gate\b/.test(text)) {
        const project = agentGateProject;
        return message([
          project.title,
          project.description,
          `Docs — ${project.docsUrl}`,
          `Playground — ${project.demoUrl}`,
          `GitHub — ${project.repoUrl}`,
          `npm — ${project.packageUrl}`,
        ].join("\n"));
      }
      if (/(project|built|build|repo)/.test(text)) {
        const lines = projects
          .map((project) => `- ${project.title}: ${project.description.split(".")[0]}. ${project.repoUrl}`)
          .join("\n");
        return message(`Ben's projects:\n${lines}`);
      }
      if (/(skill|expert|good at|strength)/.test(text)) {
        return message(
          `Ben's skills:\n${skills.map((skill) => `- ${skill.title}: ${skill.description}`).join("\n")}`,
        );
      }
      if (/(blog|post|wrote|writing|article)/.test(text)) {
        const posts = await getRecentBlogPosts(5);
        return message(
          posts.length
            ? `Recent posts from ${BLOG_HOME_URL}:\n${posts.map((post) => `- ${post.title} (${post.link}): ${post.description}`).join("\n")}`
            : `Ben's blog is at ${BLOG_HOME_URL}.`,
        );
      }
      if (/(contact|reach|find|linkedin|github|hire)/.test(text)) {
        return message(
          `Find Ben online:\n${contactLinks.map((link) => `- ${link.label}: ${link.url}`).join("\n")}`,
        );
      }
      return message(
        `${INTRO}\n\nAsk me about his projects, skills, blog posts or contact links - or read the whole site at ${SITE_URL}.`,
      );
    },
  },
});
