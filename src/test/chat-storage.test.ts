import { beforeEach, describe, expect, it } from "vitest";
import {
  CHAT_THREADS_STORAGE,
  createThread,
  deleteThread,
  getThread,
  readThreads,
  updateThreadMessages,
} from "@/lib/chat-storage";
import { KEY_STORAGE, MODES, MODEL_STORAGE } from "@/lib/modes";

const friendly = MODES.find((mode) => mode.id === "friendly")!;

beforeEach(() => localStorage.clear());

describe("Chat history storage", () => {
  it("creates a reopenable thread with its mode greeting", () => {
    const thread = createThread(friendly);
    expect(getThread(thread.id)).toEqual(thread);
    expect(thread.messages).toEqual([{ role: "assistant", content: friendly.greeting }]);
  });

  it("saves messages and titles the chat from the first question", () => {
    const thread = createThread(friendly);
    updateThreadMessages(thread.id, [
      ...thread.messages,
      { role: "user", content: "  मुझे   Mumbai के बारे में बताओ  " },
      { role: "assistant", content: "Bilkul!" },
    ]);
    const saved = getThread(thread.id);
    expect(saved?.title).toBe("मुझे Mumbai के बारे में बताओ");
    expect(saved?.messages).toHaveLength(3);
  });

  it("deletes only the selected conversation", () => {
    const first = createThread(friendly);
    const second = createThread(friendly);
    deleteThread(first.id);
    expect(getThread(first.id)).toBeNull();
    expect(getThread(second.id)).not.toBeNull();
  });

  it("returns an empty history for malformed saved data", () => {
    localStorage.setItem(CHAT_THREADS_STORAGE, "not json");
    expect(readThreads()).toEqual([]);
  });

  it("never changes the saved API key or selected model", () => {
    localStorage.setItem(KEY_STORAGE, "gsk_test_key");
    localStorage.setItem(MODEL_STORAGE, "llama-3.3-70b-versatile");
    const thread = createThread(friendly);
    updateThreadMessages(thread.id, [...thread.messages, { role: "user", content: "Hello" }]);
    deleteThread(thread.id);
    expect(localStorage.getItem(KEY_STORAGE)).toBe("gsk_test_key");
    expect(localStorage.getItem(MODEL_STORAGE)).toBe("llama-3.3-70b-versatile");
  });
});
