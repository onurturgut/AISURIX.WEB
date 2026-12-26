import { EditProjectPage } from "@/components/admin/EditProjectPage";
import { requireAdmin } from "@/lib/server/auth";
import { db } from "@/lib/server/db";
export const metadata = { title: "Projeyi Düzenle — AİSURİX.WEB Yönetim" };
export default async function Page({ params }: { params: Promise<{ projectId: string }> }) {
  await requireAdmin();
  const awaitedId = (await params).projectId;
  const project = await db().projects.findOne({ id: awaitedId }, { projection: { _id: 0 } });
  return <EditProjectPage project={project ?? undefined} />;
}
