import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const manifest = JSON.parse(readFileSync("public/manifest.json", "utf8"));

describe("Home-screen app settings", () => {
  it("uses Vibe AI as the installed app name", () => {
    expect(manifest.name).toBe("Vibe AI");
  });

  it("uses Vibe AI as the short home-screen name", () => {
    expect(manifest.short_name).toBe("Vibe AI");
  });

  it("opens in standalone mode", () => {
    expect(manifest.display).toBe("standalone");
  });

  it("uses a black theme color", () => {
    expect(manifest.theme_color).toBe("#000000");
  });

  it("uses a black launch background", () => {
    expect(manifest.background_color).toBe("#000000");
  });

  it("opens at the home screen", () => {
    expect(manifest.start_url).toBe("/");
  });
});
