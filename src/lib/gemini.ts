import { useEffect, useState } from "react";
import type { ChatMessage } from "@/lib/chat-storage";

export const GEMINI_KEY_STORAGE = "gemini_api_key";
export const GEMINI_MODEL = "gemini-flash-latest";
export const GEMINI_KEY_MISSING = "Gemini API Key daalo";
export const GEMINI_CONNECTED = "Gemini Connected";
const KEY_EVENT = "vibe:gemini-key";
const OPEN_EVENT = "vibe:gemini-key-open";

export function getGeminiKey(): string {
  return localStorage.getItem(GEMINI_KEY_STORAGE)?.trim() ?? "";
}
export function saveGeminiKey(value: string) {
  const key = value.trim();
  if (key) localStorage.setItem(GEMINI_KEY_STORAGE, key);
  else localStorage.removeItem(GEMINI_KEY_STORAGE);
  window.dispatchEvent(new Event(KEY_EVENT));
}
/** Opens the Gemini key popup from anywhere in the app. */
export function openGeminiKey() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}
export function onOpenGeminiKey(handler: () => void) {
  window.addEventListener(OPEN_EVENT, handler);
  return () => window.removeEventListener(OPEN_EVENT, handler);
}
/** The saved key, kept in sync after saves. Empty until the browser has loaded it. */
export function useGeminiKey(): string {
  const [key, setKey] = useState("");
  useEffect(() => {
    const read = () => setKey(getGeminiKey());
    read();
    window.addEventListener(KEY_EVENT, read);
    window.addEventListener("storage", read);
    return () => {
      window.removeEventListener(KEY_EVENT, read);
      window.removeEventListener("storage", read);
    };
  }, []);
  return key;
}

type GeminiPart = { text: string } | { inlineData: { mimeType: string; data: string } };
export interface GeminiContent {
  role: "user" | "model";
  parts: GeminiPart[];
}

/** Converts saved chat messages to Gemini's format; uploaded photos travel with their question. */
export function toGeminiContents(messages: ChatMessage[]): GeminiContent[] {
  const contents: GeminiContent[] = [];
  for (const m of messages) {
    const parts: GeminiPart[] = [];
    if (m.content.trim()) parts.push({ text: m.content });
    const photo =
      m.role === "user" ? /^data:(image\/[a-z]+);base64,(.+)$/.exec(m.image ?? "") : null;
    if (photo?.[1] && photo[2]) parts.push({ inlineData: { mimeType: photo[1], data: photo[2] } });
    if (parts.length === 0) continue;
    const role = m.role === "user" ? "user" : "model";
    if (contents.length === 0 && role === "model") continue;
    contents.push({ role, parts });
  }
  return contents;
}

export async function streamGemini(options: {
  key: string;
  system: string;
  messages: ChatMessage[];
  onText: (answer: string) => void;
}): Promise<string> {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:streamGenerateContent?alt=sse`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": options.key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: options.system }] },
        contents: toGeminiContents(options.messages),
      }),
    },
  );
  if (!response.ok || !response.body) {
    const detail = await response.text().catch(() => "");
    throw new Error(
      response.status === 401 ||
        response.status === 403 ||
        (response.status === 400 && /api key/i.test(detail))
        ? "Gemini API Key galat hai. Upar Key icon dabakar sahi key daalo."
        : response.status === 429
          ? "Gemini ki limit abhi poori ho gayi hai. Thodi der baad dobara try karo."
          : "Jawab poora nahi ho paya. Thodi der baad dobara try karo.",
    );
  }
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
      let chunk: { candidates?: { content?: { parts?: { text?: string }[] } }[] };
      try {
        chunk = JSON.parse(line.slice(5).trim());
      } catch {
        continue;
      }
      const delta = (chunk.candidates?.[0]?.content?.parts ?? []).map((p) => p.text ?? "").join("");
      if (delta) {
        answer += delta;
        options.onText(answer);
      }
    }
  }
  if (!answer) throw new Error("Koi jawab nahi aaya. Dobara try karo.");
  return answer;
}
