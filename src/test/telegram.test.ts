import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { submitContact, retryTelegram } from "@/lib/server/actions";
import { notifyTelegram } from "@/lib/server/telegram";
import type { Message } from "@/lib/types";

const { messages, after, requireAdmin } = vi.hoisted(() => ({
  messages: { updateOne: vi.fn(), findOneAndUpdate: vi.fn() },
  after: vi.fn(),
  requireAdmin: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("next/server", () => ({ after }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/server/db", () => ({ db: () => ({ messages }) }));
vi.mock("@/lib/server/auth", () => ({ requireAdmin }));
vi.mock("@/lib/server/storage", () => ({}));

const input = {
  name: "Ada Yılmaz",
  email: "ada@example.com",
  phone: "+90 555 123 45 67",
  service: "SEO & GEO",
  message: "Yeni bir web sitesi istiyorum.\nİkinci satır.",
};
const token = "123:fake_token";
const fetchMock = vi.fn();
let record: Message;
async function deliver() {
  return after.mock.calls[0][0]();
}

beforeEach(() => {
  vi.resetAllMocks();
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-03-08T22:15:36Z"));
  vi.stubEnv("TELEGRAM_BOT_TOKEN", token);
  vi.stubEnv("TELEGRAM_CHAT_ID", "test-chat");
  vi.stubGlobal("fetch", fetchMock);
  vi.spyOn(console, "warn").mockImplementation(() => {});
  messages.updateOne.mockImplementation(async (_filter, update) => {
    if (update.$setOnInsert) {
      record = update.$setOnInsert;
      return { acknowledged: true, upsertedCount: 1 };
    }
    Object.assign(record, update.$set);
    return { acknowledged: true, modifiedCount: 1 };
  });
  messages.findOneAndUpdate.mockImplementation(async () => record);
  fetchMock.mockResolvedValue(Response.json({ ok: true }));
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("contact notifications", () => {
  it("saves first and sends the stored fields in Istanbul time after the response", async () => {
    expect(await submitContact(input)).toBe(true);
    expect(record).toMatchObject({ status: "new", telegram: "pending", body: input.message });
    expect(fetchMock).not.toHaveBeenCalled();
    await deliver();
    expect(fetchMock).toHaveBeenCalledOnce();
    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe(`https://api.telegram.org/bot${token}/sendMessage`);
    expect(options.method).toBe("POST");
    expect(options.signal).toBeInstanceOf(AbortSignal);
    expect(JSON.parse(options.body)).toMatchObject({
      chat_id: "test-chat",
      text: [
        "🚀 AISURIX.WEB — Yeni Proje Talebi",
        "",
        "👤 Ad Soyad: Ada Yılmaz",
        "📧 E-posta: ada@example.com",
        "📞 Telefon: +90 555 123 45 67",
        "💻 Talep Edilen Hizmet: SEO & GEO",
        "",
        "📝 Mesaj:",
        input.message,
        "",
        "🕒 Gönderim Tarihi: 9.03.2026 01:15:36",
        "",
        "📌 Durum: Yeni Talep",
      ].join("\n"),
    });
    expect(record.telegram).toBe("sent");
  });

  it("does not schedule a notification for invalid or failed writes", async () => {
    expect(await submitContact({ ...input, message: "short" })).toBe(false);
    messages.updateOne.mockRejectedValueOnce(new Error("write error"));
    await expect(submitContact(input)).rejects.toThrow("write error");
    expect(after).not.toHaveBeenCalled();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("deduplicates identical normalized submissions and permits distinct requests", async () => {
    await submitContact(input);
    messages.updateOne.mockResolvedValueOnce({ acknowledged: true, upsertedCount: 0 });
    expect(await submitContact({ ...input, name: " Ada Yılmaz " })).toBe(true);
    expect(messages.updateOne.mock.calls[0][0]).toEqual(messages.updateOne.mock.calls[1][0]);
    expect(after).toHaveBeenCalledOnce();
    await submitContact({ ...input, service: "Diğer" });
    expect(messages.updateOne.mock.calls[2][0]).not.toEqual(messages.updateOne.mock.calls[0][0]);
    expect(after).toHaveBeenCalledTimes(2);
  });

  it("only sends when the database claim succeeds", async () => {
    await submitContact(input);
    messages.findOneAndUpdate.mockResolvedValueOnce(null);
    expect(await notifyTelegram(record.id)).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(messages.findOneAndUpdate).toHaveBeenCalledWith(
      { id: record.id, telegram: "pending", telegramSending: { $ne: true } },
      expect.anything(),
      expect.anything(),
    );
  });

  it.each(["http", "api", "timeout", "network", "configuration"])(
    "preserves the saved request for a %s failure without logging secrets",
    async (failure) => {
      if (failure === "http") fetchMock.mockResolvedValueOnce(new Response(null, { status: 429 }));
      if (failure === "api") fetchMock.mockResolvedValueOnce(Response.json({ ok: false }));
      if (failure === "timeout")
        fetchMock.mockRejectedValueOnce(new DOMException(token, "TimeoutError"));
      if (failure === "network") fetchMock.mockRejectedValueOnce(new Error(token));
      if (failure === "configuration") vi.stubEnv("TELEGRAM_CHAT_ID", "");
      expect(await submitContact(input)).toBe(true);
      await deliver();
      expect(record).toMatchObject({ status: "new", telegram: "failed", body: input.message });
      if (failure === "configuration") expect(fetchMock).not.toHaveBeenCalled();
      expect(console.warn).toHaveBeenCalled();
      const log = JSON.stringify(vi.mocked(console.warn).mock.calls);
      for (const privateValue of [
        token,
        input.email,
        input.name,
        input.phone,
        input.message,
        "test-chat",
      ]) {
        expect(log).not.toContain(privateValue);
      }
    },
  );

  it("keeps the full record and the notification footer for long messages", async () => {
    const message = "💻".repeat(2000);
    await submitContact({ ...input, message });
    await deliver();
    const { text } = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(text.length).toBeLessThanOrEqual(4096);
    expect(text.isWellFormed()).toBe(true);
    expect(text).toContain("…\n\n🕒 Gönderim Tarihi:");
    expect(text.endsWith("📌 Durum: Yeni Talep")).toBe(true);
    expect(record.body).toBe(message);
  });

  it("requires an administrator to retry a failed delivery", async () => {
    await submitContact(input);
    record.telegram = "failed";
    requireAdmin.mockRejectedValueOnce(new Error("unauthorized"));
    await expect(retryTelegram(record.id)).rejects.toThrow("unauthorized");
    expect(fetchMock).not.toHaveBeenCalled();
    expect(await retryTelegram(record.id)).toBe(true);
    expect(messages.findOneAndUpdate.mock.calls[0][0].telegram).toBe("failed");
    expect(record.telegram).toBe("sent");
  });
});
