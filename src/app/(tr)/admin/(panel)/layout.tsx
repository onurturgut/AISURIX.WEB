import { AdminShell } from "@/components/admin/AdminShell";
import { requireAdmin, account } from "@/lib/server/auth";
import { db } from "@/lib/server/db";

export default async function Layout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const [{ name, avatar }, count] = await Promise.all([
    account(),
    db().messages.countDocuments({ status: "new" }),
  ]);
  return (
    <AdminShell name={name} avatar={avatar} count={count}>
      {children}
    </AdminShell>
  );
}
