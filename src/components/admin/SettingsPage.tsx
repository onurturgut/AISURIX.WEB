"use client";
import { save } from "@/lib/admin-client";
import { saveSettings } from "@/lib/server/actions";

import { User } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";

import { PageHeader, Panel } from "@/components/admin/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { isEmail } from "@/lib/validation";

export function SettingsPage({
  profile,
}: {
  profile: { name: string; email: string; avatar: string | null };
}) {
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [repeat, setRepeat] = useState("");
  const [avatar, setAvatar] = useState<string | null>(profile.avatar);
  const selected = useRef<File | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const avatarUrl = useRef<string | null>(null);

  useEffect(
    () => () => {
      if (avatarUrl.current) URL.revokeObjectURL(avatarUrl.current);
    },
    [],
  );

  const pickAvatar = (file: File | undefined) => {
    if (!file) return;
    selected.current = file;
    if (avatarUrl.current) URL.revokeObjectURL(avatarUrl.current);
    avatarUrl.current = URL.createObjectURL(file);
    setAvatar(avatarUrl.current);
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found: Record<string, string> = {};
    if (!name.trim()) found["name"] = "Ad soyad gerekli.";
    if (!isEmail(email)) found["email"] = "Geçerli bir e-posta adresi yazın.";
    if (next || repeat || current) {
      if (!current) found["current"] = "Mevcut şifrenizi yazın.";
      if (next.length < 8) found["next"] = "Yeni şifre en az 8 karakter olmalı.";
      if (next !== repeat) found["repeat"] = "Şifreler eşleşmiyor.";
    }
    setErrors(found);
    if (
      !Object.keys(found).length &&
      (await save(saveSettings({ name, email, current, next, file: selected.current })))
    ) {
      setCurrent("");
      setNext("");
      setRepeat("");
      selected.current = null;
    }
  };

  const field = (
    id: string,
    label: string,
    value: string,
    onChange: (v: string) => void,
    props: { type?: string; autoComplete?: string } = {},
  ) => (
    <div>
      <Label htmlFor={`settings-${id}`}>{label}</Label>
      <Input
        id={`settings-${id}`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={Boolean(errors[id])}
        aria-describedby={errors[id] ? `settings-${id}-error` : undefined}
        className="mt-2 aria-invalid:border-foreground"
        {...props}
      />
      {errors[id] ? (
        <p id={`settings-${id}-error`} className="mt-2 text-xs font-medium">
          {errors[id]}
        </p>
      ) : null}
    </div>
  );

  return (
    <form noValidate onSubmit={onSubmit} className="space-y-6">
      <PageHeader
        title="Hesap Ayarları"
        description="Yönetici profilinizi ve şifrenizi düzenleyin."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Profil">
          <div className="space-y-5 p-5">
            <div className="flex items-center gap-5">
              <span className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-full border bg-secondary">
                {avatar ? (
                  <img
                    src={avatar}
                    alt="Profil görseli önizlemesi"
                    className="size-full object-cover"
                  />
                ) : (
                  <User className="size-7" strokeWidth={1.4} aria-hidden="true" />
                )}
              </span>
              <div>
                <Label
                  htmlFor="settings-avatar"
                  className="inline-flex h-9 cursor-pointer items-center rounded-md border border-input px-4 text-sm font-medium hover:bg-accent has-focus-visible:ring-2 has-focus-visible:ring-ring"
                >
                  Profil görseli seç
                  <input
                    id="settings-avatar"
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="sr-only"
                    onChange={(e) => pickAvatar(e.target.files?.[0])}
                  />
                </Label>
                <p className="mt-2 text-xs text-muted-foreground">En fazla 5 MB.</p>
              </div>
            </div>
            {field("name", "Ad Soyad", name, setName, { autoComplete: "name" })}
            {field("email", "E-posta", email, setEmail, { type: "email", autoComplete: "email" })}
          </div>
        </Panel>

        <Panel title="Şifre">
          <div className="space-y-5 p-5">
            {field("current", "Mevcut şifre", current, setCurrent, {
              type: "password",
              autoComplete: "current-password",
            })}
            {field("next", "Yeni şifre", next, setNext, {
              type: "password",
              autoComplete: "new-password",
            })}
            {field("repeat", "Yeni şifre tekrar", repeat, setRepeat, {
              type: "password",
              autoComplete: "new-password",
            })}
          </div>
        </Panel>
      </div>

      <div className="flex justify-end border-t pt-6">
        <Button type="submit">Kaydet</Button>
      </div>
    </form>
  );
}
