import { readFile } from "node:fs/promises";
import { upload, readImage, removeImages } from "../src/lib/server/storage.ts";

const required = ["R2_ACCOUNT_ID", "R2_BUCKET", "R2_ACCESS_KEY_ID", "R2_SECRET_ACCESS_KEY"];
const missing = required.filter((key) => !process.env[key]?.trim());

async function verifyStorage() {
  const icon = await readFile(new URL("../public/favicon.svg", import.meta.url));
  const file = new File([icon], "favicon.svg", { type: "image/svg+xml" });
  const url = await upload(file);
  const key = url.slice("/media/".length);
  try {
    const result = await readImage(key);
    const data = Buffer.from(await result.Body.transformToByteArray());
    if (data.toString("ascii", 8, 12) !== "WEBP") throw new Error("InvalidImage");
  } finally {
    await removeImages([url]);
  }
  try {
    const remaining = await readImage(key);
    remaining.Body?.destroy();
    throw new Error("DeleteFailed");
  } catch (error) {
    if (error.name !== "NoSuchKey") throw error;
  }
  console.log("R2 bağlantısı doğrulandı. Test görseli yüklendi, okundu ve silindi.");
}

if (missing.length) {
  console.error("Eksik R2 ayarları:", missing.join(", "));
  process.exitCode = 1;
} else {
  try {
    await verifyStorage();
  } catch (error) {
    console.error("R2 kontrolü başarısız.", error.$metadata?.httpStatusCode ?? error.name);
    process.exitCode = 1;
  }
}
