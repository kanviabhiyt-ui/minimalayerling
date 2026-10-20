import { describe, expect, it } from "vitest";
import { DEFAULT_WORKPLANE_WORKSPACE, normalizeWorkspaceSettings } from "@/lib/workplaneSettings";

describe("background, workplane and edge line settings", () => {
  it("starts with neutral surfaces, no extra edge lines, and black edges when enabled", () => {
    expect(DEFAULT_WORKPLANE_WORKSPACE.background).toBe("#f5f6f8");
    expect(DEFAULT_WORKPLANE_WORKSPACE.surfaceColor).toBe("#eceff3");
    expect(DEFAULT_WORKPLANE_WORKSPACE.edgeLines).toBe(false);
    expect(DEFAULT_WORKPLANE_WORKSPACE.edgeColor).toBe("#000000");
  });

  it("keeps what was chosen", () => {
    const settings = normalizeWorkspaceSettings({ background: "#ffffff", surfaceColor: "#e0e0e0", edgeLines: true, edgeColor: "#333333" });
    expect(settings).toMatchObject({ background: "#ffffff", surfaceColor: "#e0e0e0", edgeLines: true, edgeColor: "#333333" });
  });

  it("takes settings saved before they existed as the defaults, and refuses a colour that is none", () => {
    const old = normalizeWorkspaceSettings({ gridColor: "#c08a12" });
    expect(old.surfaceColor).toBe("#eceff3");
    expect(old.edgeLines).toBe(false);
    const broken = normalizeWorkspaceSettings({ surfaceColor: "red", edgeColor: "#12", edgeLines: "yes" });
    expect(broken.surfaceColor).toBe("#eceff3");
    expect(broken.edgeColor).toBe("#000000");
    expect(broken.edgeLines).toBe(false);
  });
});
