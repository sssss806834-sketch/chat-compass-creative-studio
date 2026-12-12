import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, History, MessageSquareText, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { deleteThread, readThreads, type ChatThread } from "@/lib/chat-storage";
import { WorkspaceShell } from "@/components/workspace/shell";
import { Button } from "@/components/ui/button";
import { MODES } from "@/lib/modes";

export const Route = createFileRoute("/history")({
  head: () => ({
    meta: [
      { title: "Chat History — Saqib.ai" },
      {
        name: "description",
        content: "Reopen or delete your locally saved Saqib.ai conversations.",
      },
      { property: "og:title", content: "Chat History — Saqib.ai" },
      {
        property: "og:description",
        content: "Your saved conversations, stored only in this browser.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: HistoryPage,
});

function modeFor(thread: ChatThread) {
  return MODES.find((mode) => mode.id === thread.mode) ?? { title: "Chat", emoji: "💬" };
}

function HistoryPage() {
  const [threads, setThreads] = useState<ChatThread[] | null>(null);

  useEffect(() => setThreads(readThreads()), []);

  const remove = (id: string) => {
    if (!window.confirm("Delete this chat permanently? This cannot be undone.")) return;
    deleteThread(id);
    setThreads(readThreads());
  };

  return (
    <WorkspaceShell mode="chat">
      <main className="overflow-y-auto w-full flex-1">
        <div className="mx-auto min-h-screen max-w-2xl px-4 py-6 sm:px-5 sm:py-10">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              aria-label="Back to home"
              className="rounded-lg border p-2 hover:bg-accent"
            >
              <ArrowLeft className="size-4" />
            </Link>
            <div>
              <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
                <History className="size-6 text-primary" /> Chat History
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">Saved only in this browser.</p>
            </div>
          </div>

          {threads === null ? (
            <p className="mt-8 text-sm text-muted-foreground">Loading your chats…</p>
          ) : threads.length === 0 ? (
            <section className="mt-8 rounded-2xl border border-dashed px-5 py-12 text-center">
              <MessageSquareText className="mx-auto size-8 text-muted-foreground" />
              <h2 className="mt-4 font-semibold">No saved chats yet</h2>
              <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
                Start any mode from the home screen and your conversation will appear here
                automatically.
              </p>
              <Link
                to="/"
                className="mt-5 inline-flex rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
              >
                Start a chat
              </Link>
            </section>
          ) : (
            <div className="mt-6 space-y-3">
              {threads.map((thread) => {
                const mode = modeFor(thread);
                const preview =
                  [...thread.messages].reverse().find((message) => message.role === "user")
                    ?.content ??
                  thread.messages.at(-1)?.content ??
                  "No messages";
                return (
                  <article
                    key={thread.id}
                    className="flex items-stretch gap-2 rounded-2xl border bg-card p-2"
                  >
                    <Link
                      to="/chat/$mode/$threadId"
                      params={{ mode: thread.mode, threadId: thread.id }}
                      className="min-w-0 flex-1 rounded-xl px-3 py-2 transition hover:bg-accent"
                    >
                      <div className="flex items-center gap-2">
                        <span aria-hidden>{mode.emoji}</span>
                        <h2 className="truncate font-semibold">{thread.title}</h2>
                      </div>
                      <p className="mt-1 truncate text-sm text-muted-foreground">{preview}</p>
                      <p className="mt-2 text-xs text-muted-foreground">
                        {mode.title} ·{" "}
                        {new Intl.DateTimeFormat("en-IN", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        }).format(new Date(thread.updatedAt))}
                      </p>
                    </Link>
                    <Button
                      type="button"
                      onClick={() => remove(thread.id)}
                      aria-label={`Delete ${thread.title}`}
                      title="Delete chat"
                      className="self-center rounded-xl p-3 text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </WorkspaceShell>
  );
}
