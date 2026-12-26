import "server-only";
import { after } from "next/server";
import type { Message } from "../types";
import { db } from "./db";

const turkeyTime = new Intl.DateTimeFormat("tr-TR", {
  timeZone: "Europe/Istanbul",
  dateStyle: "short",
  timeStyle: "medium",
});

function formatNotification(message: Message) {
  const header = [
    "🚀 AISURIX.WEB — Yeni Proje Talebi",
    "",
    `👤 Ad Soyad: ${message.name}`,
    `📧 E-posta: ${message.email}`,
    `📞 Telefon: ${message.phone}`,
    `💻 Talep Edilen Hizmet: ${message.service}`,
    "",
    "📝 Mesaj:",
    "",
  ].join("\n");
  const footer = `\n\n🕒 Gönderim Tarihi: ${turkeyTime.format(new Date(message.createdAt))}\n\n📌 Durum: Yeni Talep`;
  const available = 4096 - header.length - footer.length;
  const body =
    message.body.length <= available
      ? message.body
      : message.body.slice(0, available - 1).toWellFormed() + "…";
  return header + body + footer;
}

// Log only internal identifiers and fixed error categories. Fetch errors can contain the token.
function logFailure(id: string, reason: string, status?: number) {
  console.warn("Telegram bildirimi başarısız", { id, reason, status });
}

async function sendMessage(message: Message) {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();
  if (!token || !chatId) {
    logFailure(message.id, "missing_configuration");
    return false;
  }

  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: formatNotification(message),
        link_preview_options: { is_disabled: true },
      }),
      redirect: "error",
      cache: "no-store",
      signal: AbortSignal.timeout(6000),
    });
    if (!response.ok) {
      logFailure(message.id, "http_error", response.status);
      return false;
    }
    const result = await response.json();
    if (result?.ok !== true) {
      logFailure(message.id, "api_error");
      return false;
    }
    return true;
  } catch (error) {
    const timeout = error instanceof Error && error.name === "TimeoutError";
    logFailure(message.id, timeout ? "timeout" : "request_error");
    return false;
  }
}

export async function notifyTelegram(id: string, expected: "pending" | "failed" = "pending") {
  try {
    const { messages } = db();
    const message = await messages.findOneAndUpdate(
      { id, telegram: expected, telegramSending: { $ne: true } },
      { $set: { telegram: "pending", telegramSending: true } },
      { returnDocument: "after" },
    );
    if (!message) return false;

    const sent = await sendMessage(message);
    await messages.updateOne(
      { id, telegramSending: true },
      { $set: { telegram: sent ? "sent" : "failed" }, $unset: { telegramSending: "" } },
    );
    return sent;
  } catch {
    logFailure(id, "database_error");
    return false;
  }
}

export function scheduleTelegram(id: string) {
  try {
    after(() => notifyTelegram(id));
  } catch {
    logFailure(id, "schedule_error");
  }
}
