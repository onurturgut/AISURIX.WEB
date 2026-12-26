import { describe, expect, it } from "vitest";

import { messages, projects, publishedProjects, socialLinks } from "@/lib/content";
import type { Project } from "@/lib/types";
import { validateContact } from "@/lib/validation";

describe("no invented content", () => {
  it("ships without any project, message or social address", () => {
    expect(projects).toHaveLength(0);
    expect(messages).toHaveLength(0);
    expect(socialLinks.every((l) => l.value === null && !l.enabled)).toBe(true);
  });
});

describe("project showcase", () => {
  it("shows only published projects, in display order", () => {
    const base: Project = {
      id: "a",
      name: "A",
      businessName: "A",
      category: "Web Sitesi",
      description: "",
      technologies: [],
      liveUrl: null,
      logoUrl: null,
      desktopImageUrl: null,
      mobileImageUrl: null,
      status: "published",
      order: 2,
      createdAt: "2026-01-01",
    };
    const list: Project[] = [
      base,
      { ...base, id: "b", status: "draft", order: 0 },
      { ...base, id: "c", order: 1 },
    ];
    expect(publishedProjects(list).map((p) => p.id)).toEqual(["c", "a"]);
  });
});

describe("contact form validation", () => {
  const valid = {
    name: "Ada Yılmaz",
    email: "ada@example.com",
    phone: "+90 555 123 45 67",
    service: "SEO & GEO",
    message: "Yeni bir web sitesi projesi hakkında görüşmek istiyorum.",
  };

  it("accepts a complete request", () => {
    expect(validateContact(valid)).toEqual({});
  });

  it("flags every missing or malformed field", () => {
    const errors = validateContact({
      name: "",
      email: "ada@",
      phone: "123",
      service: "",
      message: "kısa",
    });
    expect(Object.keys(errors).sort()).toEqual(["email", "message", "name", "phone", "service"]);
  });
});
