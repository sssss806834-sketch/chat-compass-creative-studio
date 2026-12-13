import { createFileRoute } from "@tanstack/react-router";
import { ChatWorkspace } from "@/components/workspace/chat-workspace";
export const Route = createFileRoute("/photo")({
  head: () => ({
    meta: [
      { title: "Photo Questions — Vibe AI" },
      {
        name: "description",
        content: "Upload a photo and ask Vibe AI questions with Gemini Vision.",
      },
      { property: "og:title", content: "Photo Questions — Vibe AI" },
      {
        property: "og:description",
        content: "Understand your photos with Gemini-powered answers.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <ChatWorkspace mode="photo" />,
});
