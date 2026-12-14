import { modelLabel } from "@/lib/modes";

interface GroqChunk {
  choices?: { delta?: { content?: string } }[];
  error?: { message?: string };
}

/** Streams a Groq chat answer, calling onText with the answer so far. */
export async function streamGroq(options: {
  key: string;
  model: string;
  system: string;
  history: { role: "user" | "assistant"; content: string }[];
  signal: AbortSignal;
  onText: (answer: string) => void;
}): Promise<void> {
  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    signal: options.signal,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${options.key}` },
    body: JSON.stringify({
      model: options.model,
      stream: true,
      messages: [
        { role: "system", content: options.system },
        ...options.history.map((m) => ({ role: m.role, content: m.content })),
      ],
    }),
  });
  if (!response.ok || !response.body)
    throw new Error(
      response.status === 401
        ? "Your Groq key was rejected. Check it in Settings."
        : response.status === 429
          ? "Groq is busy. Please wait a moment before trying again."
          : response.status === 400 || response.status === 404
            ? `${modelLabel(options.model)} is unavailable for your key. Choose another model in Settings.`
            : "The answer could not finish. Please try again later.",
    );
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let answer = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    for (const line of lines) {
      if (!line.startsWith("data:")) continue;
      const raw = line.slice(5).trim();
      if (raw === "[DONE]") continue;
      let chunk: GroqChunk;
      try {
        chunk = JSON.parse(raw);
      } catch {
        continue;
      }
      if (chunk.error) throw new Error("The answer was interrupted.");
      const delta = chunk.choices?.[0]?.delta?.content;
      if (delta) {
        answer += delta;
        options.onText(answer);
      }
    }
  }
  if (!answer) throw new Error("No answer came back. Please try again later.");
}
