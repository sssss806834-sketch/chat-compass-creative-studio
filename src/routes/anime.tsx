import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import { FalKeySettings } from "@/components/fal-key-settings";
import { FAL_KEY_STORAGE } from "@/lib/modes";

const FAL_MODEL = "fal-ai/kling-video/v1.6/standard/text-to-video";

export const Route = createFileRoute("/anime")({
  head: () => ({
    meta: [
      { title: "Script to Anime Video — Saqib.ai" },
      { name: "description", content: "Turn a script into a short anime-style video." },
      { property: "og:title", content: "Script to Anime Video — Saqib.ai" },
      { property: "og:description", content: "Turn a script into a short anime-style video." },
    ],
  }),
  component: AnimePage,
});

function AnimePage() {
  const [script, setScript] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [video, setVideo] = useState("");
  const [busy, setBusy] = useState(false);

  const generate = async () => {
    const key = localStorage.getItem(FAL_KEY_STORAGE);
    if (!key) return setError("Add your fal.ai API key with the Settings icon first.");
    if (!script.trim()) return;
    setBusy(true);
    setError("");
    setVideo("");
    setStatus("Sending your script…");
    const headers = { Authorization: `Key ${key}`, "Content-Type": "application/json" };
    try {
      const start = await fetch(`https://queue.fal.run/${FAL_MODEL}`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          prompt: `Anime style, vibrant Japanese animation, cinematic. ${script.trim()}`.slice(
            0,
            2400,
          ),
          duration: "5",
          aspect_ratio: "9:16",
        }),
      });
      if (!start.ok)
        throw new Error(
          start.status === 401 || start.status === 403
            ? "Your fal.ai key was rejected. Check it in Settings."
            : "fal.ai couldn't start the video. Check your fal.ai balance and try again.",
        );
      const job = await start.json();
      for (;;) {
        await new Promise((r) => setTimeout(r, 4000));
        const s = await (await fetch(job.status_url, { headers })).json();
        if (s.status === "COMPLETED") break;
        if (s.status === "FAILED" || s.status === "ERROR")
          throw new Error("Video generation failed.");
        setStatus(
          s.status === "IN_QUEUE" ? "Waiting in line…" : "Drawing your anime video… (1–3 min)",
        );
      }
      const result = await (await fetch(job.response_url, { headers })).json();
      if (!result?.video?.url) throw new Error("No video came back. Please try again.");
      setVideo(result.video.url);
      setStatus("");
    } catch (caught) {
      setStatus("");
      setError(
        caught instanceof Error && caught.message !== "Failed to fetch"
          ? caught.message
          : "Couldn't reach fal.ai. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="mx-auto min-h-dvh max-w-2xl px-5 py-6">
      <div className="flex items-center justify-between gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-sm"
        >
          <ArrowLeft className="size-4" /> Back
        </Link>
        <FalKeySettings />
      </div>
      <h1 className="mt-6 text-2xl font-bold">🎌 Script to Anime Video</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Paste your script or scene. You'll get a 5-second anime-style video.
      </p>
      <textarea
        aria-label="Script"
        value={script}
        onChange={(e) => setScript(e.target.value)}
        rows={7}
        placeholder="A young samurai stands on a rooftop at sunset as cherry blossoms swirl…"
        className="mt-4 w-full rounded-xl border bg-input/30 p-3 text-sm outline-hidden focus:border-primary"
      />
      <button
        type="button"
        onClick={generate}
        disabled={busy || !script.trim()}
        className="mt-3 w-full rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground disabled:opacity-50"
      >
        {busy ? "Generating…" : "Generate video"}
      </button>
      <div aria-live="polite" className="mt-3 text-sm">
        {status && <p className="text-muted-foreground">{status}</p>}
        {error && (
          <p role="alert" className="text-destructive">
            {error}
          </p>
        )}
      </div>
      {video && (
        <div className="mt-4">
          <video
            src={video}
            controls
            autoPlay
            loop
            playsInline
            className="w-full rounded-2xl border"
          />
          <a
            href={video}
            target="_blank"
            rel="noreferrer"
            className="mt-2 inline-block text-sm text-primary underline"
          >
            Open / download video
          </a>
        </div>
      )}
    </main>
  );
}
