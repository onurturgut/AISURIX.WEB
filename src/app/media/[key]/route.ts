import { readImage } from "@/lib/server/storage";
import { db } from "@/lib/server/db";
import { requireAdmin } from "@/lib/server/auth";

export async function GET(_: Request, { params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  if (!/^[a-f0-9-]{36}\.webp$/.test(key)) return new Response(null, { status: 404 });
  if (!process.env.MONGODB_URI) return new Response(null, { status: 404 });
  const url = "/media/" + key;
  const project = await db().projects.findOne({
    $or: [{ logoUrl: url }, { desktopImageUrl: url }, { mobileImageUrl: url }],
  });
  if (project?.status !== "published") {
    if (!project && !(await db().accounts.findOne({ avatar: url })))
      return new Response(null, { status: 404 });
    await requireAdmin();
  }
  const image = await readImage(key).catch((error) => {
    if (error.name === "NoSuchKey") return null;
    throw error;
  });
  if (!image?.Body) return new Response(null, { status: 404 });
  return new Response(Buffer.from(await image.Body.transformToByteArray()), {
    headers: {
      "Content-Type": "image/webp",
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
