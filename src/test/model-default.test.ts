import { describe, expect, it } from "vitest";

import { DEFAULT_MODEL, MODELS } from "@/lib/modes";

describe("Default model", () => {
  it("uses Llama 4 Scout 17B when nothing is saved yet", () => {
    expect(DEFAULT_MODEL).toBe("meta-llama/llama-4-scout-17b-16e-instruct");
  });

  it("offers that model in the picker", () => {
    expect(MODELS.some((m) => m.id === DEFAULT_MODEL)).toBe(true);
  });
});
