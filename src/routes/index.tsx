import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { History } from "lucide-react";
import { useEffect, useState } from "react";
import { FalKeySettings } from "@/components/fal-key-settings";
import { createThread, readThreads } from "@/lib/chat-storage";
import { DEFAULT_MODEL, KEY_STORAGE, MODELS, MODEL_STORAGE, MODES, type Mode } from "@/lib/modes";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Saqib.ai — Pick a mode" },
      {
        name: "description",
        content: "Four AI chat modes with saved history and Hindi or English voice input.",
      },
      { property: "og:title", content: "Saqib.ai — Pick a mode" },
      {
        property: "og:description",
        content: "Four AI chat modes with saved history and Hindi or English voice input.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

function Index() {
  const navigate = useNavigate();
  const [key, setKey] = useState("");
  const [saved, setSaved] = useState(false);
  const [editing, setEditing] = useState(false);
  const [model, setModel] = useState(DEFAULT_MODEL);
  const [historyCount, setHistoryCount] = useState(0);

  useEffect(() => {
    const savedKey = localStorage.getItem(KEY_STORAGE) ?? "";
    setKey(savedKey);
    setSaved(!!savedKey);
    setModel(localStorage.getItem(MODEL_STORAGE) ?? DEFAULT_MODEL);
    setHistoryCount(readThreads().length);
  }, []);

  const save = () => {
    const trimmedKey = key.trim();
    if (!trimmedKey) return;
    localStorage.setItem(KEY_STORAGE, trimmedKey);
    setSaved(true);
    setEditing(false);
  };

  const pickModel = (id: string) => {
    setModel(id);
    localStorage.setItem(MODEL_STORAGE, id);
  };

  const openMode = (mode: Mode) => {
    const thread = createThread(mode);
    void navigate({
      to: "/chat/$mode/$threadId",
      params: { mode: mode.id, threadId: thread.id },
    });
  };

  return (
    <main className="mx-auto min-h-screen max-w-2xl px-5 py-8 sm:py-10">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Saqib<span className="text-primary">.ai</span>
          </h1>
          <p className="mt-1 text-muted-foreground">Choose a mode to start a new saved chat.</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Link
            to="/history"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl border bg-card px-3 py-2 text-sm font-medium transition hover:border-primary"
          >
            <History className="size-4" /> History
            {historyCount > 0 && (
              <span className="rounded-full bg-primary px-1.5 py-0.5 text-xs font-semibold text-primary-foreground">
                {historyCount}
              </span>
            )}
          </Link>
          <FalKeySettings />
        </div>
      </div>

      <section className="mt-6 rounded-2xl border bg-card p-4">
        {saved && !editing ? (
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">✅ Groq API key saved on this device</p>
            <button onClick={() => setEditing(true)} className="text-sm font-medium text-primary">
              Change
            </button>
          </div>
        ) : (
          <div>
            <label htmlFor="key" className="text-sm font-medium">
              Groq API key
            </label>
            <p className="mt-1 text-xs text-muted-foreground">
              Get a free key at{" "}
              <a
                className="text-primary underline"
                href="https://console.groq.com/keys"
                target="_blank"
                rel="noreferrer"
              >
                console.groq.com/keys
              </a>
              . It stays in this browser only.
            </p>
            <div className="mt-3 flex gap-2">
              <input
                id="key"
                type="password"
                value={key}
                onChange={(event) => setKey(event.target.value)}
                placeholder="gsk_..."
                className="min-w-0 flex-1 rounded-xl border bg-input/30 px-3 py-2 text-sm outline-hidden focus:border-primary"
              />
              <button
                onClick={save}
                className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
              >
                Save
              </button>
            </div>
          </div>
        )}
      </section>

      <section className="mt-4 rounded-2xl border bg-card p-4">
        <label htmlFor="model" className="text-sm font-medium">
          Model
        </label>
        <p className="mt-1 text-xs text-muted-foreground">
          Pick the AI that answers. It applies to every mode.
        </p>
        <select
          id="model"
          value={model}
          onChange={(event) => pickModel(event.target.value)}
          className="mt-3 w-full appearance-none rounded-xl border bg-input/30 px-3 py-2.5 text-sm outline-hidden focus:border-primary"
        >
          {MODELS.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label} — {item.note}
            </option>
          ))}
        </select>
      </section>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {MODES.map((mode) => (
          <button
            key={mode.id}
            type="button"
            onClick={() => openMode(mode)}
            className="group rounded-2xl border bg-card p-5 text-left transition hover:-translate-y-0.5 hover:border-primary"
          >
            <div className="text-3xl">{mode.emoji}</div>
            <h2 className="mt-3 text-lg font-semibold">{mode.title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{mode.tagline}</p>
            <p className="mt-4 text-xs font-medium text-primary">Start new chat →</p>
          </button>
        ))}
        <Link
          to="/anime"
          className="group rounded-2xl border bg-card p-5 text-left transition hover:-translate-y-0.5 hover:border-primary"
        >
          <div className="text-3xl">🎌</div>
          <h2 className="mt-3 text-lg font-semibold">Script to Anime Video</h2>
          <p className="mt-1 text-sm text-muted-foreground">Turn your script into an anime clip</p>
          <p className="mt-4 text-xs font-medium text-primary">Create video →</p>
        </Link>
      </div>
    </main>
  );
}
