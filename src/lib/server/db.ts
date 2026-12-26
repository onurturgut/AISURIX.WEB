import "server-only";
import { MongoClient } from "mongodb";
import type { Project, Message, SocialLink } from "../types";
import { socialLinks } from "../content";

type Account = {
  _id: string;
  email: string;
  name: string;
  avatar: string | null;
  passwordHash: string;
};
type Session = { _id: string; expires: Date };

const shared = globalThis as typeof globalThis & { mongo?: MongoClient };

export function db() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI gerekli");
  shared.mongo ??= new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });
  const database = shared.mongo.db(process.env.MONGODB_DB || "aisurix");
  return {
    projects: database.collection<Project>("projects"),
    messages: database.collection<Message & { telegramSending?: boolean }>("messages"),
    links: database.collection<{ _id: string; links: SocialLink[] }>("social"),
    accounts: database.collection<Account>("accounts"),
    sessions: database.collection<Session>("sessions"),
  };
}

export async function getLinks() {
  return (await db().links.findOne({ _id: "site" }))?.links ?? socialLinks;
}

export async function getProjects(publicOnly = false) {
  return db()
    .projects.find(publicOnly ? { status: "published" } : {}, { projection: { _id: 0 } })
    .sort({ order: 1, createdAt: -1 })
    .toArray();
}

export async function getMessages() {
  return db()
    .messages.find({}, { projection: { _id: 0, telegramSending: 0 } })
    .sort({ createdAt: -1 })
    .toArray();
}

export async function publicContent() {
  if (!process.env.MONGODB_URI) return { projects: [], links: socialLinks };
  const [projects, links] = await Promise.all([getProjects(true), getLinks()]);
  return { projects, links: links.filter((l) => l.enabled && l.platform !== "email") };
}
