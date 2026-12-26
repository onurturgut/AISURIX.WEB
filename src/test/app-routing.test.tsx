import { describe, it, expect } from "vitest";
import { existsSync } from "node:fs";
describe("Next.js routes", () => {
  it("includes the English page", () => expect(existsSync("src/app/(en)/en/page.tsx")).toBe(true));
  it.each([
    "page",
    "admin/login/page",
    "admin/(panel)/page",
    "admin/(panel)/messages/page",
    "admin/(panel)/projects/page",
    "admin/(panel)/projects/new/page",
    "admin/(panel)/projects/[projectId]/edit/page",
    "admin/(panel)/settings/page",
    "admin/(panel)/social-links/page",
  ])("includes %s", (path) => expect(existsSync("src/app/(tr)/" + path + ".tsx")).toBe(true));
});
