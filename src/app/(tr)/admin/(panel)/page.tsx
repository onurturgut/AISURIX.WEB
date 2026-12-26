import { Dashboard } from "@/components/admin/Dashboard";
import { requireAdmin } from "@/lib/server/auth";
import { getProjects, getMessages } from "@/lib/server/db";
export const metadata = { title: "Genel Bakış — AİSURİX.WEB Yönetim" };
export default async function Page() {
  await requireAdmin();

  const [projects, messages] = await Promise.all([getProjects(), getMessages()]);
  return <Dashboard projects={projects} messages={messages} />;
}
