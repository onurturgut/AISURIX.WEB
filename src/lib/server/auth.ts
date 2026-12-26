import "server-only";
import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "./db";
import { FOUNDER } from "../site";

const derive = promisify(scrypt);
const cookie = "aisurix_admin";
const digest = (token: string) => createHash("sha256").update(token).digest("hex");

export async function hashPassword(password: string, salt = randomBytes(16).toString("hex")) {
  const key = (await derive(password, salt, 64)) as Buffer;
  return salt + ":" + key.toString("hex");
}

export async function matches(password: string, hash: string) {
  if (!/^[a-f0-9]{32}:[a-f0-9]{128}$/.test(hash)) return false;
  const candidate = await hashPassword(password, hash.split(":")[0]);
  return timingSafeEqual(Buffer.from(candidate), Buffer.from(hash));
}

export async function account() {
  const saved = await db().accounts.findOne({ _id: "admin" });
  if (saved) return saved;

  const password = process.env.ADMIN_PASSWORD;
  const passwordHash =
    process.env.ADMIN_PASSWORD_HASH?.trim() || (password ? await hashPassword(password) : "");
  return {
    _id: "admin",
    name: FOUNDER,
    email: process.env.ADMIN_EMAIL?.trim().toLowerCase() ?? "",
    passwordHash,
    avatar: null,
  };
}

export async function requireAdmin() {
  const token = (await cookies()).get(cookie)?.value;
  if (
    !token ||
    !process.env.MONGODB_URI ||
    !(await db().sessions.findOne({ _id: digest(token), expires: { $gt: new Date() } }))
  )
    redirect("/admin/login");
}

export async function createSession() {
  const token = randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + 8 * 3600000);
  await db().sessions.createIndex({ expires: 1 }, { expireAfterSeconds: 0 });
  await db().sessions.insertOne({ _id: digest(token), expires });
  (await cookies()).set(cookie, token, {
    expires,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });
}

export async function clearSession() {
  const jar = await cookies();
  const token = jar.get(cookie)?.value;
  if (token) await db().sessions.deleteOne({ _id: digest(token) });
  jar.delete(cookie);
}
