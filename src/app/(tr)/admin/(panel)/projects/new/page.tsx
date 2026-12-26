import { NewProjectPage } from "@/components/admin/NewProjectPage";
import { requireAdmin } from "@/lib/server/auth";
export const metadata = { title: "Yeni Proje — AİSURİX.WEB Yönetim" };
export default async function Page() {
  await requireAdmin();

  return <NewProjectPage />;
}
