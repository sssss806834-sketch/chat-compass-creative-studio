import { createFileRoute } from "@tanstack/react-router";
import { ChatWorkspace } from "@/components/workspace/chat-workspace";
export const Route = createFileRoute("/anime")({
  head: () => ({
    meta: [
      { title: "Script to Anime Video — Vibe AI" },
      {
        name: "description",
        content: "Turn a script into a short anime-style video using your fal.ai key.",
      },
      { property: "og:title", content: "Script to Anime Video — Vibe AI" },
      { property: "og:description", content: "Bring your next anime story to life." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <ChatWorkspace mode="anime" />,
});
