export type ProjectStatus = "draft" | "published";

export interface Project {
  id: string;
  name: string;
  businessName: string;
  category: string;
  description: string;
  technologies: string[];
  liveUrl: string | null;
  logoUrl: string | null;
  desktopImageUrl: string | null;
  mobileImageUrl: string | null;
  status: ProjectStatus;
  order: number;
  createdAt: string;
}

export type MessageStatus = "new" | "read" | "in_talks" | "replied" | "done" | "archived";

export interface Message {
  telegram?: "sent" | "pending" | "failed";
  id: string;
  name: string;
  email: string;
  phone: string;
  service: string;
  body: string;
  status: MessageStatus;
  createdAt: string;
}

export type SocialPlatform = "instagram" | "linkedin" | "whatsapp" | "github" | "email";

export interface SocialLink {
  platform: SocialPlatform;
  /** Full link (or address for e-mail). Null until the owner adds one. */
  value: string | null;
  enabled: boolean;
}

export interface ContactFormValues {
  name: string;
  email: string;
  phone: string;
  service: string;
  message: string;
}
