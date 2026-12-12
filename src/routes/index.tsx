import { createFileRoute } from "@tanstack/react-router";
import { ChatWorkspace } from "@/components/workspace/chat-workspace";
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Saqib.ai — Your everyday AI companion" },
      {
        name: "description",
        content: "Chat, ask about photos, study, and create images or anime videos with Saqib.ai.",
      },
      { property: "og:title", content: "Saqib.ai — Your everyday AI companion" },
      {
        property: "og:description",
        content: "A space to ask, learn, imagine, and create with Saqib.ai.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <ChatWorkspace mode="chat" />,
});
