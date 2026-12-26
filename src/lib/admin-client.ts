import { toast } from "sonner";

export async function save(action: Promise<boolean>) {
  try {
    if (await action) {
      toast.success("Değişiklikler kaydedildi.");
      return true;
    }
  } catch {
    toast.error("İşlem tamamlanamadı. Bilgilerinizi ve bağlantıyı kontrol edin.");
    return false;
  }
  toast.error("İşlem tamamlanamadı. Bilgilerinizi kontrol edin.");
  return false;
}
