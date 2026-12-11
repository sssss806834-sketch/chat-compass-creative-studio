import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { DEFAULT_MODEL, KEY_STORAGE, MODELS, MODEL_STORAGE, MODES } from "@/lib/modes";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "Groq Chat — Pick a mode" }, { name: "description", content: "Four AI chat modes powered by Groq." }] }),
  component: Index,
});

function Index() {
  const [key, setKey] = useState("");
  const [saved, setSaved] = useState(false);
  const [editing, setEditing] = useState(false);
  const [model, setModel] = useState(DEFAULT_MODEL);
  useEffect(() => {
    const k = localStorage.getItem(KEY_STORAGE) ?? "";
    setKey(k);
    setSaved(!!k);
    setModel(localStorage.getItem(MODEL_STORAGE) ?? DEFAULT_MODEL);
  }, []);
  const save = () => {
    const k = key.trim();
    if (!k) return;
    localStorage.setItem(KEY_STORAGE, k);
    setSaved(true);
    setEditing(false);
  };
  const pickModel = (id: string) => {
    setModel(id);
    localStorage.setItem(MODEL_STORAGE, id);
  };
  return (
    <main className="mx-auto min-h-screen max-w-2xl px-5 py-10">
      <h1 className="text-3xl font-bold tracking-tight">
        Groq <span className="text-primary">Chat</span>
      </h1>
      <p className="mt-1 text-muted-foreground">Choose a mode to start chatting.</p>

      <section className="mt-6 rounded-2xl border bg-card p-4">
        {saved && !editing ? (
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">✅ Groq API key saved on this device</p>
            <button onClick={() => setEditing(true)} className="text-sm font-medium text-primary">Change</button>
          </div>
        ) : (
          <div>
            <label htmlFor="key" className="text-sm font-medium">Groq API key</label>
            <p className="mt-1 text-xs text-muted-foreground">
              Get a free key at{" "}
              <a className="text-primary underline" href="https://console.groq.com/keys" target="_blank" rel="noreferrer">console.groq.com/keys</a>. It stays in this browser only.
            </p>
            <div className="mt-3 flex gap-2">
              <input id="key" type="password" value={key} onChange={(e) => setKey(e.target.value)} placeholder="gsk_..." className="min-w-0 flex-1 rounded-xl border bg-input/30 px-3 py-2 text-sm outline-hidden focus:border-primary" />
              <button onClick={save} className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">Save</button>
            </div>
          </div>
        )}
      </section>

      <section className="mt-4 rounded-2xl border bg-card p-4">
        <label htmlFor="model" className="text-sm font-medium">Model</label>
        <p className="mt-1 text-xs text-muted-foreground">Pick the AI that answers. It applies to every mode.</p>
        <select
          id="model"
          value={model}
          onChange={(e) => pickModel(e.target.value)}
          className="mt-3 w-full appearance-none rounded-xl border bg-input/30 px-3 py-2.5 text-sm outline-hidden focus:border-primary"
        >
          {MODELS.map((m) => (
            <option key={m.id} value={m.id}>
              {m.label} — {m.note}
            </option>
          ))}
        </select>
      </section>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {MODES.map((m) => (
          <Link key={m.id} to="/chat/$mode" params={{ mode: m.id }} className="group rounded-2xl border bg-card p-5 transition hover:-translate-y-0.5 hover:border-primary">
            <div className="text-3xl">{m.emoji}</div>
            <h2 className="mt-3 text-lg font-semibold">{m.title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{m.tagline}</p>
          </Link>
        ))}
      </div>
    </main>
  );
}
