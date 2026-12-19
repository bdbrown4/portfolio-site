import { useState } from "react";
import type { FC } from "react";
import { api } from "~/utils/api";
import type { BlogFeedItem } from "~/server/blog-feed";
import { DarkLightTheme } from "./dark-light-theme.component";
import { BlogFeed } from "./blog-feed.component";
import { Introduction } from "./introduction.component";
import { Icon } from "./icons.component";
import { Skills } from "./skills.component";
import { FeaturedProject, Projects } from "./projects.component";

interface LandingProps {
    recentPosts: BlogFeedItem[];
    siteOrigin: string;
}

export const Landing: FC<LandingProps> = ({ recentPosts, siteOrigin }) => {
    const [toggleTheme, setToggleTheme] = useState(false);
    const { data } = api.icon.getAll.useQuery();

    return (
        <main className={!toggleTheme ? "dark:bg-gradient-to-r from-gray-700 via-gray-900 to-black" : "bg-gradient-to-r from-blue-300 via-green-200 to-yellow-300"}>
            <DarkLightTheme toggleTheme={toggleTheme} setToggleTheme={setToggleTheme} />
            <div className="mx-auto flex max-w-5xl flex-col items-center gap-12 px-4 py-8 sm:px-8">
                <header className="flex flex-col items-center gap-6">
                    <Introduction />
                    <div className="flex min-h-[30px] items-center justify-center gap-4">
                        <Icon icons={data} />
                    </div>
                </header>
                <FeaturedProject />
                <BlogFeed posts={recentPosts} />
                <Skills />
                <Projects />
                <footer className="w-full max-w-2xl pb-8 text-center text-sm text-slate-700 dark:text-slate-300">
                    <details className="mb-6">
                        <summary className="cursor-pointer font-medium">Agent connection details</summary>
                        <p className="my-3 break-words">
                            Connect to <a className="underline underline-offset-4" rel="mcp noreferrer" href="/mcp" target="_blank">{`${siteOrigin}/mcp`}</a> for read-only access.
                        </p>
                        <div className="flex flex-wrap justify-center gap-x-5 gap-y-3">
                            {[
                                ["/agents.md", "Agent guide"],
                                ["/llms.txt", "llms.txt"],
                                ["/.well-known/ai-catalog.json", "AI Catalog"],
                                ["/mcp/server-card", "MCP connection card"],
                                ["/.well-known/mcp-server-card.json", "MCP tool card"],
                                ["/.well-known/agent-card.json", "A2A card"],
                            ].map(([url, label]) => (
                                <a key={url} className="underline underline-offset-4" href={url} target="_blank" rel="noreferrer">{label}</a>
                            ))}
                        </div>
                    </details>
                    &copy; {new Date().getFullYear()} Ben Brown
                </footer>
            </div>
        </main>
    );
}
