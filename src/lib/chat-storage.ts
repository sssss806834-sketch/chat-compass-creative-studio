import { MODES, type Mode, type ModeId } from "@/lib/modes";

export const CHAT_THREADS_STORAGE = "groq_chat_threads_v1";
export const THREADS_EVENT = "vibe-threads";

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  image?: string;
  feedback?: "up" | "down" | undefined;
}

export interface ChatThread {
  id: string;
  mode: ModeId;
  title: string;
  createdAt: string;
  updatedAt: string;
  messages: ChatMessage[];
}

function isChatMessage(value: unknown): value is ChatMessage {
  if (!value || typeof value !== "object") return false;
  const message = value as Record<string, unknown>;
  return (
    (message["role"] === "user" || message["role"] === "assistant") &&
    typeof message["content"] === "string" &&
    (message["image"] === undefined || typeof message["image"] === "string") &&
    (message["feedback"] === undefined ||
      message["feedback"] === "up" ||
      message["feedback"] === "down")
  );
}

function parseThread(value: unknown): ChatThread | null {
  if (!value || typeof value !== "object") return null;
  const thread = value as Record<string, unknown>;
  if (
    typeof thread["id"] !== "string" ||
    typeof thread["mode"] !== "string" ||
    !MODES.some((mode) => mode.id === thread["mode"]) ||
    typeof thread["title"] !== "string" ||
    typeof thread["createdAt"] !== "string" ||
    typeof thread["updatedAt"] !== "string" ||
    !Array.isArray(thread["messages"]) ||
    !thread["messages"].every(isChatMessage)
  ) {
    return null;
  }
  return thread as unknown as ChatThread;
}

export function readThreads(): ChatThread[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(CHAT_THREADS_STORAGE);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map(parseThread)
      .filter((thread): thread is ChatThread => thread !== null)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  } catch {
    return [];
  }
}

function writeThreads(threads: ChatThread[], announce = true): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CHAT_THREADS_STORAGE, JSON.stringify(threads));
  } catch (error) {
    console.error("Could not save chat history", error);
  }
  if (announce) window.dispatchEvent(new Event(THREADS_EVENT));
}

export function getThread(id: string): ChatThread | null {
  return readThreads().find((thread) => thread.id === id) ?? null;
}

export function createThread(mode: Mode): ChatThread {
  const now = new Date().toISOString();
  const thread: ChatThread = {
    id: crypto.randomUUID(),
    mode: mode.id,
    title: mode.title,
    createdAt: now,
    updatedAt: now,
    messages: [{ role: "assistant", content: mode.greeting }],
  };
  writeThreads([thread, ...readThreads()]);
  return thread;
}

export function titleForMessages(mode: Mode, messages: ChatMessage[]): string {
  const firstQuestion = messages
    .find((message) => message.role === "user")
    ?.content.trim()
    .replace(/\s+/g, " ");
  if (!firstQuestion) return mode.title;
  return firstQuestion.length > 52 ? `${firstQuestion.slice(0, 52)}…` : firstQuestion;
}

export function updateThreadMessages(id: string, messages: ChatMessage[]): void {
  const threads = readThreads();
  let renamed = false;
  const updated = threads.map((thread) => {
    if (thread.id !== id) return thread;
    const mode = MODES.find((item) => item.id === thread.mode);
    const title = mode ? titleForMessages(mode, messages) : thread.title;
    renamed = title !== thread.title;
    return {
      ...thread,
      title,
      updatedAt: new Date().toISOString(),
      messages,
    };
  });
  // Streaming saves many times a second; lists only need to hear about a new title.
  writeThreads(updated, renamed);
}

export function deleteThread(id: string): void {
  writeThreads(readThreads().filter((thread) => thread.id !== id));
}

export function clearThreads(): void {
  writeThreads([]);
}

/** Chats whose title or any message contains the search text, ignoring case. */
export function searchThreads(threads: ChatThread[], query: string): ChatThread[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return threads;
  return threads.filter(
    (thread) =>
      thread.title.toLowerCase().includes(needle) ||
      thread.messages.some((message) => message.content.toLowerCase().includes(needle)),
  );
}

/** A plain-text copy of a chat, used for sharing and the text export. */
export function chatToText(title: string, messages: ChatMessage[]): string {
  const lines = messages.map((message) => {
    const body = [message.content, message.image ? "[image]" : ""].filter(Boolean).join("\n");
    return `${message.role === "user" ? "You" : "Vibe AI"}: ${body}`;
  });
  return [`Vibe AI — ${title}`, ...lines].join("\n\n");
}
