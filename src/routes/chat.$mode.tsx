import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { DEFAULT_MODEL, KEY_STORAGE, MODEL_STORAGE, MODES, modelLabel } from "@/lib/modes";

export const Route = createFileRoute("/chat/$mode")({
  loader: ({ params }) => {
    const mode = MODES.find((m) => m.id === params.mode);
    if (!mode) throw notFound();
    return { mode };
  },
  head: ({ loaderData }) => ({ meta: [{ title: loaderData ? `${loaderData.mode.title} — Groq Chat` : "Groq Chat" }] }),
  errorComponent: () => <div className="p-8">Something went wrong. <Link to="/" className="text-primary">Back</Link></div>,
  notFoundComponent: () => <div className="p-8">Mode not found. <Link to="/" className="text-primary">Back</Link></div>,
  component: Chat,
});

type Msg = { role: "user" | "assistant"; content: string };

function Chat() {
  const { mode } = Route.useLoaderData();
  const [msgs, setMsgs] = useState<Msg[]>([{ role: "assistant", content: mode.greeting }]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [model, setModel] = useState(DEFAULT_MODEL);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs]);

  useEffect(() => {
    setModel(localStorage.getItem(MODEL_STORAGE) || DEFAULT_MODEL);
  }, []);

  const send = async () => {
    const text = input.trim();
    if (!text || busy) return;
    const key = localStorage.getItem(KEY_STORAGE);
    if (!key) { setError("Please add your Groq API key on the home screen first."); return; }
    setError("");
    const history: Msg[] = [...msgs, { role: "user", content: text }];
    setMsgs([...history, { role: "assistant", content: "" }]);
    setInput("");
    setBusy(true);
    try {
      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
        body: JSON.stringify({ model, stream: true, messages: [{ role: "system", content: mode.prompt }, ...history] }),
      });
      if (!res.ok || !res.body) {
        throw new Error(res.status === 401 ? "Your API key was rejected. Check it on the home screen." : res.status === 429 ? "Rate limit reached — wait a moment and try again." : res.status === 400 || res.status === 404 ? `The model "${modelLabel(model)}" isn't available for your key. Pick another one on the home screen.` : "The AI couldn't reply. Please try again.");
      }
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let buf = "", acc = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        const lines = buf.split("\n");
        buf = lines.pop() ?? "";
        for (const line of lines) {
          const t = line.trim();
          if (!t.startsWith("data:")) continue;
          const data = t.slice(5).trim();
          if (data === "[DONE]") continue;
          try {
            const delta = JSON.parse(data).choices?.[0]?.delta?.content;
            if (delta) {
              acc += delta;
              setMsgs([...history, { role: "assistant", content: acc }]);
            }
          } catch { /* partial line */ }
        }
      }
    } catch (e) {
      setMsgs(history);
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto flex h-dvh max-w-2xl flex-col animate-in fade-in slide-in-from-right-4 duration-300">
      <header className="flex items-center gap-3 border-b px-4 py-3">
        <Link to="/" className="rounded-lg border px-3 py-1.5 text-sm">← Back</Link>
        <span className="text-xl">{mode.emoji}</span>
        <div className="min-w-0">
          <h1 className="truncate font-semibold">{mode.title}</h1>
          <p className="truncate text-xs text-muted-foreground">{modelLabel(model)}</p>
        </div>
      </header>
      <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
        {msgs.map((m, i) => (
          <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
            <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${m.role === "user" ? "bg-primary text-primary-foreground" : "bg-card border"}`}>
              {m.content ? <div className="prose-chat"><ReactMarkdown>{m.content}</ReactMarkdown></div> : <span className="animate-pulse text-muted-foreground">Thinking…</span>}
            </div>
          </div>
        ))}
        {error && <p className="text-center text-sm text-destructive">{error}</p>}
        <div ref={end} />
      </div>
      <form onSubmit={(e) => { e.preventDefault(); void send(); }} className="flex gap-2 border-t p-3">
        <textarea value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void send(); } }} rows={1} placeholder="Type a message…" aria-label="Message" className="min-w-0 flex-1 resize-none rounded-xl border bg-input/30 px-3 py-2.5 text-sm outline-hidden focus:border-primary" />
        <button type="submit" disabled={busy || !input.trim()} className="rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50">Send</button>
      </form>
    </div>
  );
}
