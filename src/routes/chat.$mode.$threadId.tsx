import { createFileRoute, Link, notFound } from "@tanstack/react-router";

import { useEffect, useState } from "react";
import { getThread, type ChatThread } from "@/lib/chat-storage";
import { MODES } from "@/lib/modes";
import { ChatWorkspace } from "@/components/workspace/chat-workspace";
import { modeFromStorage } from "@/lib/workspace-modes";

export const Route = createFileRoute("/chat/$mode/$threadId")({
  loader: ({ params }) => {
    const mode = MODES.find((item) => item.id === params.mode);
    if (!mode) throw notFound();
    return { mode, threadId: params.threadId };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData ? `${loaderData.mode.title} — Saqib.ai` : "Saved Chat — Saqib.ai" },
      {
        name: "description",
        content: "A saved Saqib.ai conversation with streaming replies and voice input.",
      },
      {
        property: "og:title",
        content: loaderData ? `${loaderData.mode.title} — Saqib.ai` : "Saved Chat — Saqib.ai",
      },
      {
        property: "og:description",
        content: "A saved Saqib.ai conversation with streaming replies and voice input.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  errorComponent: () => (
    <div className="p-8">
      Something went wrong.{" "}
      <Link to="/" className="text-primary">
        Back
      </Link>
    </div>
  ),
  notFoundComponent: () => (
    <div className="p-8">
      Mode not found.{" "}
      <Link to="/" className="text-primary">
        Back
      </Link>
    </div>
  ),
  component: SavedChat,
});

type ThreadState =
  { status: "loading" } | { status: "missing" } | { status: "ready"; thread: ChatThread };

function SavedChat() {
  const { mode, threadId } = Route.useLoaderData();
  const [state, setState] = useState<ThreadState>({ status: "loading" });

  useEffect(() => {
    const thread = getThread(threadId);
    setState(
      thread && thread.mode === mode.id ? { status: "ready", thread } : { status: "missing" },
    );
  }, [mode.id, threadId]);

  if (state.status === "loading") {
    return (
      <div className="flex min-h-dvh items-center justify-center text-sm text-muted-foreground">
        Opening your saved chat…
      </div>
    );
  }

  if (state.status === "missing") {
    return (
      <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center px-5 text-center">
        <h1 className="text-xl font-semibold">This chat isn't saved here</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          It may have been deleted, or it belongs to another browser.
        </p>
        <div className="mt-5 flex gap-3">
          <Link to="/history" className="rounded-xl border px-4 py-2 text-sm">
            View history
          </Link>
          <Link
            to="/"
            className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
          >
            Back home
          </Link>
        </div>
      </main>
    );
  }

  return (
    <ChatWorkspace
      key={state.thread.id}
      thread={state.thread}
      mode={modeFromStorage(mode.id)}
      {...(mode.id === "friendly" ||
      mode.id === "research" ||
      mode.id === "script" ||
      mode.id === "qa"
        ? { legacyMode: mode }
        : {})}
    />
  );
}
