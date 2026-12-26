"use server";
import { notifyTelegram, scheduleTelegram } from "./telegram";
import { createHash, randomUUID } from "node:crypto";
import { ObjectId } from "mongodb";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "./db";
import { account, requireAdmin, createSession, clearSession, hashPassword, matches } from "./auth";
import { upload, removeImages } from "./storage";
import { isEmail, isPhone, isHttpUrl, validateContact } from "../validation";
import { PROJECT_CATEGORIES, SERVICE_OPTIONS, MESSAGE_STATUS_LABELS } from "../site";
import { socialLinks } from "../content";
import type { Project, MessageStatus, ContactFormValues, SocialLink, Message } from "../types";

export async function login(email: string, password: string) {
  if (!process.env.MONGODB_URI || !isEmail(email) || !password || password.length > 256)
    return false;
  const admin = await account();
  if (admin.email !== email.trim().toLowerCase() || !(await matches(password, admin.passwordHash)))
    return false;
  await createSession();
  redirect("/admin");
}

export async function logout() {
  await clearSession();
  redirect("/admin/login");
}

export async function saveSettings(input: {
  name: string;
  email: string;
  current: string;
  next: string;
  file: File | null;
}) {
  await requireAdmin();
  const { name, email, current, next, file } = z
    .object({
      name: z.string().trim().min(1).max(120),
      email: z.string().trim().max(254),
      current: z.string().max(256),
      next: z.string().max(256),
      file: z.instanceof(File).nullable(),
    })
    .parse(input);
  const admin = await account();
  if (!isEmail(email)) return false;
  if (
    next &&
    (next.length < 8 || next.length > 256 || !(await matches(current, admin.passwordHash)))
  )
    return false;
  const passwordHash = next ? await hashPassword(next) : admin.passwordHash;
  const avatar = file ? await upload(file) : admin.avatar;
  try {
    await db().accounts.updateOne(
      { _id: "admin", passwordHash: admin.passwordHash, avatar: admin.avatar },
      { $set: { email: email.trim().toLowerCase(), name, passwordHash, avatar } },
      { upsert: true },
    );
  } catch (error) {
    if (file) await removeImages([avatar]);
    throw error;
  }
  if (file) await removeImages([admin.avatar]);
  if (next) {
    await db().sessions.deleteMany({});
    await createSession();
  }
  revalidatePath("/admin", "layout");
  return true;
}

export async function saveLinks(input: SocialLink[]) {
  await requireAdmin();
  const links = z
    .array(
      z.object({
        platform: z.enum(["instagram", "linkedin", "github", "whatsapp", "email"]),
        enabled: z.boolean(),
        value: z.string().trim().max(2048).nullable(),
      }),
    )
    .parse(input);
  if (
    links.length !== socialLinks.length ||
    new Set(links.map((l) => l.platform)).size !== links.length
  )
    return false;
  for (const { platform, value, enabled } of links) {
    if (!value) {
      if (enabled) return false;
      continue;
    }
    if (
      platform === "email"
        ? !isEmail(value)
        : !isHttpUrl(value) && !(platform === "whatsapp" && isPhone(value))
    )
      return false;
  }
  await db().links.updateOne({ _id: "site" }, { $set: { links } }, { upsert: true });
  revalidatePath("/");
  revalidatePath("/en");
  return true;
}

const projectSchema = z.object({
  name: z.string().trim().min(1).max(150),
  businessName: z.string().trim().max(200),
  category: z.union([z.enum(PROJECT_CATEGORIES), z.literal("")]),
  description: z.string().trim().max(6000),
  technologies: z.array(z.string().trim().min(1).max(80)).max(50),
  liveUrl: z.string().trim().max(2048).refine(isHttpUrl).nullable(),
  order: z.number().int().min(1).max(100000),
  status: z.enum(["draft", "published"]),
});
const fields = ["logoUrl", "desktopImageUrl", "mobileImageUrl"] as const;
type ImageField = (typeof fields)[number];

export async function saveProject(
  id: string | null,
  input: z.infer<typeof projectSchema>,
  images: Record<ImageField, File | null | undefined>,
) {
  await requireAdmin();
  const data = projectSchema.parse(input);
  const { projects } = db();
  const previous = id ? await projects.findOne({ id: z.uuid().parse(id) }) : null;
  if (id && !previous) return false;
  const project: Project = {
    ...data,
    id: id ?? randomUUID(),
    createdAt: previous?.createdAt ?? new Date().toISOString(),
    logoUrl: null,
    desktopImageUrl: null,
    mobileImageUrl: null,
  };
  const added: string[] = [];
  const removed: string[] = [];
  try {
    for (const field of fields) {
      const file = images[field];
      const old = previous?.[field] ?? null;
      if (file === undefined) {
        project[field] = old;
        continue;
      }
      if (file) {
        project[field] = await upload(file);
        added.push(project[field]!);
      }
      if (old) removed.push(old);
    }
    if (previous) {
      const result = await projects.replaceOne(previous, project);
      if (!result.matchedCount) throw new Error("Proje güncellendi");
    } else await projects.insertOne(project);
  } catch (error) {
    await removeImages(added);
    throw error;
  }
  await removeImages(removed);
  revalidatePath("/admin", "layout");
  revalidatePath("/");
  revalidatePath("/en");
  return true;
}

export async function changeProject(id: string, status: Project["status"] | null) {
  await requireAdmin();
  const { projects } = db();
  z.uuid().parse(id);
  if (status === null) {
    const removed = await projects.findOneAndDelete({ id });
    if (removed) await removeImages(fields.map((field) => removed[field]));
  } else {
    await projects.updateOne(
      { id },
      { $set: { status: z.enum(["draft", "published"]).parse(status) } },
    );
  }
  revalidatePath("/admin", "layout");
  revalidatePath("/");
  revalidatePath("/en");
  return true;
}

export async function changeMessage(id: string, status: MessageStatus | null) {
  await requireAdmin();
  const { messages } = db();
  z.uuid().parse(id);
  if (status === null) await messages.deleteOne({ id });
  else if (Object.hasOwn(MESSAGE_STATUS_LABELS, status))
    await messages.updateOne({ id }, { $set: { status } });
  else return false;
  revalidatePath("/admin", "layout");
  return true;
}

const duplicateWindowMs = 2 * 60 * 1000;

export async function submitContact(input: ContactFormValues) {
  const values = z
    .object({
      name: z.string().trim().max(120),
      email: z.string().trim().max(254),
      phone: z.string().trim().max(40),
      service: z.enum(SERVICE_OPTIONS),
      message: z.string().trim().max(4000),
    })
    .parse(input);
  if (Object.keys(validateContact(values)).length) return false;
  const { message, ...details } = values;
  const now = new Date();
  const record: Message = {
    ...details,
    id: randomUUID(),
    body: message,
    status: "new",
    createdAt: now.toISOString(),
    telegram: "pending",
  };

  // MongoDB's unique _id makes identical submissions atomic across server instances.
  const window = Math.floor(now.getTime() / duplicateWindowMs);
  const key = createHash("sha256")
    .update(JSON.stringify([window, values]))
    .digest();
  const result = await db().messages.updateOne(
    { _id: new ObjectId(key.subarray(0, 12)) },
    { $setOnInsert: record },
    { upsert: true },
  );
  if (!result.acknowledged) return false;
  if (result.upsertedCount === 1) scheduleTelegram(record.id);
  return true;
}

export async function retryTelegram(id: string) {
  await requireAdmin();
  z.uuid().parse(id);
  const sent = await notifyTelegram(id, "failed");
  revalidatePath("/admin/messages");
  return sent;
}
