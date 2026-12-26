import "server-only";
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import { randomUUID } from "node:crypto";
import sharp from "sharp";

let cached: S3Client | undefined;
function storage() {
  const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET } = process.env;
  if (!R2_ACCOUNT_ID || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY || !R2_BUCKET)
    throw new Error("R2 yapılandırması eksik");
  const client = (cached ??= new S3Client({
    region: "auto",
    endpoint: "https://" + R2_ACCOUNT_ID + ".r2.cloudflarestorage.com",
    credentials: { accessKeyId: R2_ACCESS_KEY_ID, secretAccessKey: R2_SECRET_ACCESS_KEY },
    requestChecksumCalculation: "WHEN_REQUIRED",
    responseChecksumValidation: "WHEN_REQUIRED",
  }));
  return { client, Bucket: R2_BUCKET };
}

export async function upload(file: File) {
  if (
    file.size > 5 * 1024 * 1024 ||
    !["image/svg+xml", "image/png", "image/webp", "image/jpeg"].includes(file.type)
  )
    throw new Error("Geçersiz görsel");
  const image = sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 24000000 });
  const { format } = await image.metadata();
  if (!format || !["svg", "png", "webp", "jpeg"].includes(format))
    throw new Error("Geçersiz görsel");
  const Body = await image
    .rotate()
    .resize({ width: 2560, height: 2560, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 90 })
    .toBuffer();
  const { client, Bucket } = storage();
  const Key = randomUUID() + ".webp";
  await client.send(new PutObjectCommand({ Bucket, Key, Body, ContentType: "image/webp" }));
  return "/media/" + Key;
}

export async function readImage(Key: string) {
  const { client, Bucket } = storage();
  return client.send(new GetObjectCommand({ Bucket, Key }));
}

export async function removeImages(urls: (string | null)[]) {
  for (const url of urls) {
    if (!url?.startsWith("/media/")) continue;
    try {
      const { client, Bucket } = storage();
      await client.send(new DeleteObjectCommand({ Bucket, Key: url.slice(7) }));
    } catch {
      console.error("R2 görseli silinemedi", url);
    }
  }
}
