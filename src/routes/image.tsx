import { createFileRoute } from "@tanstack/react-router";
import { ChatWorkspace } from "@/components/workspace/chat-workspace";
export const Route = createFileRoute("/image")({
  head: () => ({
    meta: [
      { title: "Image Maker — Vibe AI" },
      {
        name: "description",
        content: "Describe your idea and create an original image with Vibe AI.",
      },
      { property: "og:title", content: "Image Maker — Vibe AI" },
      {
        property: "og:description",
        content: "Turn your imagination into an image you can download.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <ChatWorkspace mode="image" />,
});
