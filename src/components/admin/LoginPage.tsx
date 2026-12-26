"use client";
import { login } from "@/lib/server/actions";
import Link from "next/link";
import { Eye, EyeOff, Info } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { BrandLogo } from "@/components/BrandLogo";
import { isEmail } from "@/lib/validation";

export function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [notice, setNotice] = useState(false);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found: { email?: string; password?: string } = {};
    if (!isEmail(email)) found.email = "Geçerli bir e-posta adresi yazın.";
    if (!password) found.password = "Şifrenizi yazın.";
    setErrors(found);
    if (!Object.keys(found).length) {
      try {
        setNotice(!(await login(email, password)));
      } catch {
        setNotice(true);
      }
    }
  };

  return (
    <main className="bg-page-gradient flex min-h-svh flex-col px-5 py-8 md:px-10">
      <Link href="/" className="self-start text-lg">
        <BrandLogo />
      </Link>

      <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12">
        <p className="text-label text-muted-foreground">YÖNETİM PANELİ</p>
        <h1 className="mt-5 font-display text-5xl font-bold tracking-[-0.04em]">Giriş yap.</h1>

        <form noValidate onSubmit={onSubmit} className="mt-10 space-y-6">
          <div>
            <Label htmlFor="login-email">E-posta</Label>
            <Input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "login-email-error" : undefined}
              className="mt-2 h-12 border-foreground/30 bg-background/60 aria-invalid:border-foreground"
            />
            {errors.email ? (
              <p id="login-email-error" className="mt-2 text-xs font-medium">
                {errors.email}
              </p>
            ) : null}
          </div>
          <div>
            <Label htmlFor="login-password">Şifre</Label>
            <div className="relative mt-2">
              <Input
                id="login-password"
                type={visible ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                aria-invalid={Boolean(errors.password)}
                aria-describedby={errors.password ? "login-password-error" : undefined}
                className="h-12 border-foreground/30 bg-background/60 pr-12 aria-invalid:border-foreground"
              />
              <button
                type="button"
                onClick={() => setVisible((v) => !v)}
                aria-label={visible ? "Şifreyi gizle" : "Şifreyi göster"}
                aria-pressed={visible}
                className="absolute top-1/2 right-1.5 flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md hover:bg-accent"
              >
                {visible ? (
                  <EyeOff className="size-4" aria-hidden="true" />
                ) : (
                  <Eye className="size-4" aria-hidden="true" />
                )}
              </button>
            </div>
            {errors.password ? (
              <p id="login-password-error" className="mt-2 text-xs font-medium">
                {errors.password}
              </p>
            ) : null}
          </div>

          <Button type="submit" className="h-12 w-full rounded-full text-base">
            Giriş yap
          </Button>

          <div role="status" aria-live="polite">
            {notice ? (
              <p className="flex items-start gap-2 text-sm leading-relaxed">
                <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                Giriş yapılamadı. Bilgilerinizi ve sunucu ayarlarını kontrol edin.
              </p>
            ) : null}
          </div>
        </form>
      </div>
    </main>
  );
}
