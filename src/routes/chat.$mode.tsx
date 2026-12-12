import {
  createFileRoute,
  Link,
  notFound,
  Outlet,
  useMatches,
  useNavigate,
} from "@tanstack/react-router";
import { ArrowLeft, MessageSquareText } from "lucide-react";
import { createThread } from "@/lib/chat-storage";
import { Button } from "@/components/ui/button";
import { MODES } from "@/lib/modes";

export const Route = createFileRoute("/chat/$mode")({
  loader: ({ params }) => {
    const mode = MODES.find((item) => item.id === params.mode);
    if (!mode) throw notFound();
    return { mode };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData ? `New ${loaderData.mode.title} — Saqib.ai` : "New Chat — Saqib.ai" },
      { name: "description", content: "Start a new saved conversation in this Saqib.ai mode." },
      { property: "og:title", content: "Start a new Saqib.ai" },
      {
        property: "og:description",
        content: "Start a new saved conversation in this Saqib.ai mode.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  notFoundComponent: () => (
    <div className="p-8">
      Mode not found.{" "}
      <Link to="/" className="text-primary">
        Back
      </Link>
    </div>
  ),
  component: NewChat,
});

function NewChat() {
  const { mode } = Route.useLoaderData();
  const navigate = useNavigate();
  const showingThread = useMatches({
    select: (matches) => matches.some((match) => match.routeId === "/chat/$mode/$threadId"),
  });

  if (showingThread) return <Outlet />;

  const start = () => {
    const thread = createThread(mode);
    void navigate({
      to: "/chat/$mode/$threadId",
      params: { mode: mode.id, threadId: thread.id },
      replace: true,
    });
  };

  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col items-center justify-center px-5 py-10 text-center">
      <div className="text-5xl" aria-hidden>
        {mode.emoji}
      </div>
      <h1 className="mt-5 text-2xl font-bold">{mode.title}</h1>
      <p className="mt-2 text-muted-foreground">{mode.greeting}</p>
      <Button
        type="button"
        onClick={start}
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground"
      >
        <MessageSquareText className="size-4" /> Start new chat
      </Button>
      <Link
        to="/"
        className="mt-5 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Back to modes
      </Link>
    </main>
  );
}
