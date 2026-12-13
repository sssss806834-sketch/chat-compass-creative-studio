import { createFileRoute } from "@tanstack/react-router";
import { ChatWorkspace } from "@/components/workspace/chat-workspace";
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Vibe AI — Your everyday AI companion" },
      {
        name: "description",
        content: "Chat, ask about photos, study, and create images or anime videos with Vibe AI.",
      },
      { property: "og:title", content: "Vibe AI — Your everyday AI companion" },
      {
        property: "og:description",
        content: "A space to ask, learn, imagine, and create with Vibe AI.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <ChatWorkspace mode="chat" />,
});
