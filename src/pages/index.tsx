import Head from "next/head";
import { useEffect } from "react";
import { loadWebMcp } from "@bdbrown4/agentgate/webmcp";
import { discovery } from "~/static-content/discovery.mjs";
import type { InferGetStaticPropsType, GetStaticProps } from "next";
import { Landing } from "~/components/landing.component";
import { getRecentBlogPosts } from "~/server/blog-feed";
import { siteOrigin } from "~/server/agent/site";
import type { BlogFeedItem } from "~/server/blog-feed";

interface HomeProps {
  recentPosts: BlogFeedItem[];
  siteOrigin: string;
}

export const getStaticProps: GetStaticProps<HomeProps> = async () => {
  const recentPosts = await getRecentBlogPosts(3);

  return {
    props: {
      recentPosts,
      siteOrigin,
    },
    revalidate: 3600,
  };
};

export default function Home({ recentPosts, siteOrigin }: InferGetStaticPropsType<typeof getStaticProps>) {
  useEffect(() => {
    const controller = new AbortController();
    void loadWebMcp({ signal: controller.signal }).catch(() => {
      if (!controller.signal.aborted) console.warn("Could not load portfolio WebMCP tools.");
    });
    return () => controller.abort();
  }, []);

  return (
    <>
      <Head>
        <title>Ben Brown | Full-stack developer and AI researcher</title>
        <meta name="description" content="Explore Ben Brown's projects and writing, including AgentGate, an open-source TypeScript SDK for MCP, WebMCP and A2A." />
        <link rel="icon" href="/favicon.ico" />
        {discovery.map(({ url, rel, type }) => (
          <link key={url} rel={rel} href={url} type={type} />
        ))}
      </Head>
      <Landing recentPosts={recentPosts} siteOrigin={siteOrigin} />
    </>
  );
}
