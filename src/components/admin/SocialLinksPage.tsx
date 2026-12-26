"use client";
import { save } from "@/lib/admin-client";
import { saveLinks } from "@/lib/server/actions";
import type { SocialLink } from "@/lib/types";

import { useState, type FormEvent } from "react";

import { PageHeader } from "@/components/admin/PageHeader";
import { SocialIcon, SOCIAL_META } from "@/components/site/SocialLinks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

import type { SocialPlatform } from "@/lib/types";
import { isEmail, isHttpUrl, isPhone } from "@/lib/validation";

const FIELDS: { platform: SocialPlatform; label: string; help: string; type: string }[] = [
  {
    platform: "instagram",
    label: "Instagram URL",
    help: "Instagram profilinizin tam bağlantısı.",
    type: "url",
  },
  {
    platform: "linkedin",
    label: "LinkedIn URL",
    help: "LinkedIn profilinizin veya şirket sayfanızın tam bağlantısı.",
    type: "url",
  },
  {
    platform: "github",
    label: "GitHub URL",
    help: "GitHub profilinizin tam bağlantısı.",
    type: "url",
  },
  {
    platform: "whatsapp",
    label: "WhatsApp telefon numarası veya bağlantısı",
    help: "Ülke koduyla telefon numarası ya da bir WhatsApp bağlantısı.",
    type: "text",
  },
  {
    platform: "email",
    label: "E-posta adresi",
    help: "İletişim e-posta adresi.",
    type: "email",
  },
];

function check(platform: SocialPlatform, value: string): string | null {
  const v = value.trim();
  if (!v) return null;
  if (platform === "email") return isEmail(v) ? null : "Geçerli bir e-posta adresi yazın.";
  if (platform === "whatsapp")
    return isPhone(v) || isHttpUrl(v) ? null : "Geçerli bir numara veya bağlantı yazın.";
  return isHttpUrl(v) ? null : "https:// ile başlayan geçerli bir bağlantı yazın.";
}

type State = Record<SocialPlatform, { value: string; enabled: boolean }>;

export function SocialLinksPage({ socialLinks }: { socialLinks: SocialLink[] }) {
  const [state, setState] = useState<State>(() => {
    const read = (platform: SocialPlatform) => {
      const link = socialLinks.find((l) => l.platform === platform);
      return { value: link?.value ?? "", enabled: link?.enabled ?? false };
    };
    return {
      instagram: read("instagram"),
      linkedin: read("linkedin"),
      whatsapp: read("whatsapp"),
      github: read("github"),
      email: read("email"),
    };
  });
  const [showErrors, setShowErrors] = useState(false);

  const errorFor = (platform: SocialPlatform) => {
    const field = state[platform];
    if (field.enabled && !field.value.trim()) return "Etkinleştirmek için bir değer yazın.";
    return check(platform, field.value);
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setShowErrors(true);
    if (FIELDS.every((f) => errorFor(f.platform) === null)) {
      void save(saveLinks(FIELDS.map(({ platform }) => ({ platform, ...state[platform] }))));
    }
  };

  return (
    <form noValidate onSubmit={onSubmit} className="space-y-6">
      <PageHeader
        title="Sosyal Bağlantılar"
        description="Sitenin üst ve alt bölümündeki sosyal medya bağlantıları. Bağlantısı olmayan veya kapalı olan simgeler sitede pasif görünür."
      />

      <ul className="divide-y rounded-md border bg-card">
        {FIELDS.map((field) => {
          const meta = SOCIAL_META[field.platform];

          const current = state[field.platform];
          const error = showErrors
            ? errorFor(field.platform)
            : check(field.platform, current.value);
          const inputId = `social-${field.platform}`;
          return (
            <li
              key={field.platform}
              className="grid gap-4 p-5 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:items-start"
            >
              <span className="flex size-11 items-center justify-center rounded-full border">
                <SocialIcon platform={field.platform} />
              </span>
              <div className="min-w-0">
                <Label htmlFor={inputId}>{field.label}</Label>
                <Input
                  id={inputId}
                  type={field.type}
                  value={current.value}
                  onChange={(e) =>
                    setState((s) => ({
                      ...s,
                      [field.platform]: { ...current, value: e.target.value },
                    }))
                  }
                  aria-invalid={Boolean(error)}
                  aria-describedby={`${inputId}-help`}
                  className="mt-2 aria-invalid:border-foreground"
                />
                <p id={`${inputId}-help`} className="mt-2 text-xs text-muted-foreground">
                  {error ? <span className="font-medium text-foreground">{error} </span> : null}
                  {field.help}
                </p>
              </div>
              <div className="flex items-center gap-3 sm:pt-8">
                <Switch
                  id={`${inputId}-enabled`}
                  checked={current.enabled}
                  onCheckedChange={(enabled) =>
                    setState((s) => ({ ...s, [field.platform]: { ...current, enabled } }))
                  }
                />
                <Label htmlFor={`${inputId}-enabled`} className="text-sm font-normal">
                  {current.enabled ? "Aktif" : "Pasif"}
                  <span className="sr-only"> — {meta.label}</span>
                </Label>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="flex justify-end border-t pt-6">
        <Button type="submit">Değişiklikleri Kaydet</Button>
      </div>
    </form>
  );
}
