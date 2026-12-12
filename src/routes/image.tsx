import { createFileRoute } from "@tanstack/react-router";
import { ChatWorkspace } from "@/components/workspace/chat-workspace";
export const Route = createFileRoute("/image")({
  head: () => ({
    meta: [
      { title: "Image Maker — Saqib.ai" },
      {
        name: "description",
        content: "Describe your idea and create an original image with Saqib.ai.",
      },
      { property: "og:title", content: "Image Maker — Saqib.ai" },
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
