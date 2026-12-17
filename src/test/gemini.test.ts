import { describe, expect, it } from "vitest";
import { toGeminiContents } from "@/lib/gemini";
import { MENU_MODES } from "@/lib/workspace-modes";

describe("Side menu", () => {
  it("shows exactly Chat, Photo, Anime Video and Study", () => {
    expect(MENU_MODES.map((m) => m.label)).toEqual(["Chat", "Photo", "Anime Video", "Study"]);
  });
});
describe("Gemini messages", () => {
  it("sends an uploaded photo with its question and maps answers to the model role", () => {
    expect(
      toGeminiContents([
        { role: "user", content: "Is photo me kya hai?", image: "data:image/png;base64,aGVsbG8=" },
        { role: "assistant", content: "Ek phool." },
      ]),
    ).toEqual([
      {
        role: "user",
        parts: [
          { text: "Is photo me kya hai?" },
          { inlineData: { mimeType: "image/png", data: "aGVsbG8=" } },
        ],
      },
      { role: "model", parts: [{ text: "Ek phool." }] },
    ]);
  });
  it("never starts the conversation with an assistant greeting", () => {
    expect(
      toGeminiContents([
        { role: "assistant", content: "Hi" },
        { role: "user", content: "Hello" },
      ]),
    ).toEqual([{ role: "user", parts: [{ text: "Hello" }] }]);
  });
});
