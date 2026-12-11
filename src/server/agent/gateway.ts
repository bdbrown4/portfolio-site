import { createAgentGateway } from "@bdbrown4/agentgate";
import { BLOG_HOME_URL, getRecentBlogPosts } from "~/server/blog-feed";
import { projects } from "~/components/projects.component";
import { skills } from "~/components/skills.component";

const SITE_URL =
  process.env.AGENT_SITE_URL ?? "https://portfolio-site-bdbrown4.vercel.app";
const GITHUB_URL = "https://github.com/bdbrown4";

const INTRO =
  "Ben Brown is a full-stack developer and AI researcher in Mentor, Ohio - from RAG pipelines and agentic systems to novel graph neural network architectures for relational reasoning.";

const contactLinks = [
  { label: "GitHub", url: GITHUB_URL },
  { label: "LinkedIn", url: "https://www.linkedin.com/in/bdbrown4/" },
  { label: "Blog", url: BLOG_HOME_URL },
];

/** MCP tool results are content blocks; JSON keeps structured data readable for agents. */
function textResult(value: unknown) {
  return {
    content: [
      {
        type: "text",
        text: typeof value === "string" ? value : JSON.stringify(value, null, 2),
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
    description: `${INTRO} Projects, skills, writing and contact links for AI agents.`,
  },
  auth: { required: false },
  rateLimit: { windowMs: 60_000, max: 120 },
  cors: { origins: ["*"] },
  onEvent: (event) => console.log(JSON.stringify(event)),

  mcp: {
    serverInfo: { name: "ben-brown-portfolio", version: "1.0.0" },
    tools: [
      {
        name: "list_projects",
        description:
          "List Ben's projects with descriptions, tags, repo and demo links.",
        inputSchema: { type: "object", properties: {} },
        handler: () => textResult(projects),
      },
      {
        name: "list_skills",
        description: "List Ben's AI and engineering skills with descriptions.",
        inputSchema: { type: "object", properties: {} },
        handler: () => textResult(skills),
      },
      {
        name: "get_blog_posts",
        description: `Recent posts from Ben's blog (${BLOG_HOME_URL}), newest first.`,
        inputSchema: {
          type: "object",
          properties: {
            limit: { type: "integer", minimum: 1, maximum: 20, default: 5 },
          },
        },
        handler: async (args: { limit?: number }) =>
          textResult(await getRecentBlogPosts(args?.limit ?? 5)),
      },
      {
        name: "search_blog",
        description:
          "Search Ben's blog posts by title or description; returns matching posts with links.",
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
          return textResult(
            matches.length ? matches : `No posts matched "${args.query}".`,
          );
        },
      },
      {
        name: "get_contact_links",
        description: "Where to find Ben online: GitHub, LinkedIn and his blog.",
        inputSchema: { type: "object", properties: {} },
        handler: () => textResult(contactLinks),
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
    skills: [
      {
        id: "portfolio",
        name: "Portfolio Q&A",
        description:
          "Answer questions about Ben's projects, skills, writing and contact links.",
        tags: ["portfolio", "developer", "ai-research"],
        examples: [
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
