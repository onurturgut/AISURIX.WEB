import { SettingsPage } from "@/components/admin/SettingsPage";
import { requireAdmin, account } from "@/lib/server/auth";
export const metadata = { title: "Hesap Ayarları — AİSURİX.WEB Yönetim" };
export default async function Page() {
  await requireAdmin();

  const { name, email, avatar } = await account();
  const profile = { name, email, avatar };
  return <SettingsPage profile={profile} />;
}
