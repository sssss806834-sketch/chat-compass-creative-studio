import { FAL_KEY_STORAGE } from "@/lib/modes";
export async function generateAnime(
  script: string,
  onStatus: (status: string) => void,
  signal?: AbortSignal,
): Promise<string> {
  const key = localStorage.getItem(FAL_KEY_STORAGE);
  if (!key) throw new Error("Add your fal.ai key with the fal.ai key button below first.");
  const headers = { Authorization: `Key ${key}`, "Content-Type": "application/json" };
  const start = await fetch(
    "https://queue.fal.run/fal-ai/kling-video/v1.6/standard/text-to-video",
    {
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
    },
  );
  if (!start.ok)
    throw new Error(
      start.status === 401 || start.status === 403
        ? "Your fal.ai key was rejected. Check it with the fal.ai key button below."
        : "fal.ai could not start the video. Check your balance and try again.",
    );
  const job: { status_url?: string; response_url?: string } = await start.json();
  if (
    !job.status_url ||
    !job.response_url ||
    !job.status_url.startsWith("https://queue.fal.run/") ||
    !job.response_url.startsWith("https://queue.fal.run/")
  )
    throw new Error("fal.ai returned an invalid video job.");
  for (;;) {
    await new Promise((resolve) => setTimeout(resolve, 4000));
    if (signal?.aborted) throw new Error("Stopped.");
    const response = await fetch(job.status_url, { headers });
    if (!response.ok)
      throw new Error(
        "Could not check your video. It may still be generating in fal.ai; check there before generating again.",
      );
    const state: { status?: string } = await response.json();
    if (state.status === "COMPLETED") break;
    if (state.status === "FAILED" || state.status === "ERROR")
      throw new Error("Video generation failed.");
    onStatus(state.status === "IN_QUEUE" ? "Waiting in line…" : "Drawing your anime video…");
  }
  const response = await fetch(job.response_url, { headers });
  if (!response.ok)
    throw new Error(
      "Your video could not be retrieved. Check your fal.ai account before generating again.",
    );
  const result: { video?: { url?: string } } = await response.json();
  if (!result.video?.url) throw new Error("No video was returned.");
  return result.video.url;
}
