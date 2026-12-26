import type { Message, Project, SocialLink } from "./types";

export const projects: Project[] = [];

export const messages: Message[] = [];

export const socialLinks: SocialLink[] = [
  { platform: "instagram", value: null, enabled: false },
  { platform: "linkedin", value: null, enabled: false },
  { platform: "whatsapp", value: null, enabled: false },
  { platform: "github", value: null, enabled: false },
  { platform: "email", value: null, enabled: false },
];

export function publishedProjects(list: Project[] = projects): Project[] {
  return list.filter((p) => p.status === "published").sort((a, b) => a.order - b.order);
}
