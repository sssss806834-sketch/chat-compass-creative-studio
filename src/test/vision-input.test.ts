import { describe, expect, it } from "vitest";
import { visionInputSchema, visionMessages } from "@/lib/vision-input";
import { WORKSPACE_MODES, STUDY_PROMPT } from "@/lib/workspace-modes";
describe("Workspace capabilities", () => {
  it("has exactly the five requested modes", () => {
    expect(WORKSPACE_MODES.map((m) => m.id)).toEqual(["chat", "photo", "anime", "study", "image"]);
  });
  it("sends the uploaded photo alongside its Hindi question to vision", () => {
    const photo = "data:image/png;base64,aGVsbG8=";
    const input = visionInputSchema.parse({
      messages: [{ role: "user", content: "Is photo me kya hai?", image: photo }],
    });
    expect(visionMessages(input)[1]).toEqual({
      role: "user",
      content: [
        { type: "text", text: "Is photo me kya hai?" },
        { type: "image_url", image_url: { url: photo } },
      ],
    });
  });
  it("keeps a photo in the conversation for follow-up questions", () => {
    const data = visionInputSchema.parse({
      messages: [
        { role: "user", content: "What is this?", image: "data:image/jpeg;base64,aGVsbG8=" },
        { role: "assistant", content: "A flower." },
        { role: "user", content: "What color?" },
      ],
    });
    expect(visionMessages(data)).toHaveLength(4);
    expect(visionMessages(data)[1]?.content).toEqual(
      expect.arrayContaining([
        { type: "image_url", image_url: { url: "data:image/jpeg;base64,aGVsbG8=" } },
      ]),
    );
  });
  it("rejects non-image attachments", () => {
    expect(
      visionInputSchema.safeParse({
        messages: [{ role: "user", content: "Read this", image: "data:text/html;base64,aGVsbG8=" }],
      }).success,
    ).toBe(false);
  });
  it("instructs Study Mode to explain homework and teach English step by step", () => {
    expect(STUDY_PROMPT).toContain(
      "Help with homework, teach English, and explain questions step by step",
    );
  });
});
