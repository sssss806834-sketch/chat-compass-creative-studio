import { createFileRoute } from "@tanstack/react-router";
import { ChatWorkspace } from "@/components/workspace/chat-workspace";
export const Route = createFileRoute("/study")({
  head: () => ({
    meta: [
      { title: "Study — Saqib.ai" },
      {
        name: "description",
        content: "Learn English, work through homework, and understand questions with Saqib.ai.",
      },
      { property: "og:title", content: "Study — Saqib.ai" },
      {
        property: "og:description",
        content: "Patient, step-by-step help for your next learning adventure.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <ChatWorkspace mode="study" />,
});
