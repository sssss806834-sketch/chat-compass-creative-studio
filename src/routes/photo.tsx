import { createFileRoute } from "@tanstack/react-router";
import { ChatWorkspace } from "@/components/workspace/chat-workspace";
export const Route = createFileRoute("/photo")({
  head: () => ({
    meta: [
      { title: "Photo Questions — Saqib.ai" },
      {
        name: "description",
        content: "Upload a photo and ask Saqib.ai questions with Gemini Vision.",
      },
      { property: "og:title", content: "Photo Questions — Saqib.ai" },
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
