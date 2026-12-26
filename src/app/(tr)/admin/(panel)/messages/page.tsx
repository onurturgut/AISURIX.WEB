import { MessagesPage } from "@/components/admin/MessagesPage";
import { requireAdmin } from "@/lib/server/auth";
import { getMessages } from "@/lib/server/db";
export const metadata = { title: "Mesajlar — AİSURİX.WEB Yönetim" };
export default async function Page() {
  await requireAdmin();

  const messages = await getMessages();
  return <MessagesPage messages={messages} />;
}
