"use client";
import { submitContact } from "@/lib/server/actions";
import { useEnglish } from "./Language";
import { ArrowUpRight, CircleAlert, Info, Check, ChevronsUpDown } from "lucide-react";
import { useId, useState, type FormEvent } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Combobox } from "@base-ui/react/combobox";
import { Textarea } from "@/components/ui/textarea";
import { SERVICE_OPTIONS, EN_OPTIONS } from "@/lib/site";
import type { ContactFormValues } from "@/lib/types";
import { cn } from "@/lib/utils";
import { validateContact, type ContactErrors } from "@/lib/validation";

const EMPTY: ContactFormValues = { name: "", email: "", phone: "", service: "", message: "" };

const fieldClass =
  "h-14 rounded-none border-0 border-b border-foreground/30 bg-transparent px-0 text-lg shadow-none placeholder:text-muted-foreground/70 focus-visible:border-foreground focus-visible:ring-0 focus-visible:outline-hidden aria-invalid:border-b-2 aria-invalid:border-foreground md:text-lg";

function FieldError({ id, message }: { id: string; message: string | undefined }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-2 flex items-center gap-2 text-sm font-medium text-foreground">
      <CircleAlert className="size-4 shrink-0" aria-hidden="true" />
      {message}
    </p>
  );
}

export function ContactForm() {
  const en = useEnglish();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const uid = useId();
  const [values, setValues] = useState<ContactFormValues>(EMPTY);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof ContactFormValues, boolean>>>({});
  const [notice, setNotice] = useState(false);

  const update = (key: keyof ContactFormValues, value: string) => {
    const next = { ...values, [key]: value };
    setValues(next);
    setNotice(false);
    setFailed(false);
    if (touched[key]) setErrors(validateContact(next, en));
  };

  const blur = (key: keyof ContactFormValues) => {
    setTouched((t) => ({ ...t, [key]: true }));
    setErrors(validateContact(values, en));
  };

  const shown = (key: keyof ContactFormValues) => (touched[key] ? errors[key] : undefined);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = validateContact(values, en);
    setErrors(found);
    setTouched({ name: true, email: true, phone: true, service: true, message: true });
    if (Object.keys(found).length > 0) {
      setNotice(false);
      return;
    }
    if (busy) return;
    setBusy(true);
    setFailed(false);
    try {
      if (!(await submitContact(values))) {
        setFailed(true);
        return;
      }
      setValues(EMPTY);
      setTouched({});
      setNotice(true);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  const id = (name: string) => `${uid}-${name}`;

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="grid grid-cols-1 gap-x-8 gap-y-9 md:grid-cols-2"
    >
      <div>
        <Label htmlFor={id("name")} className="text-label text-muted-foreground">
          {en ? "FULL NAME" : "AD SOYAD"}
        </Label>
        <Input
          id={id("name")}
          name="name"
          maxLength={120}
          autoComplete="name"
          value={values.name}
          onChange={(e) => update("name", e.target.value)}
          onBlur={() => blur("name")}
          aria-invalid={Boolean(shown("name"))}
          aria-describedby={shown("name") ? id("name-error") : undefined}
          className={fieldClass}
        />
        <FieldError id={id("name-error")} message={shown("name")} />
      </div>

      <div>
        <Label htmlFor={id("email")} className="text-label text-muted-foreground">
          {en ? "EMAIL ADDRESS" : "E-POSTA ADRESİ"}
        </Label>
        <Input
          id={id("email")}
          name="email"
          maxLength={254}
          type="email"
          autoComplete="email"
          value={values.email}
          onChange={(e) => update("email", e.target.value)}
          onBlur={() => blur("email")}
          aria-invalid={Boolean(shown("email"))}
          aria-describedby={shown("email") ? id("email-error") : undefined}
          className={fieldClass}
        />
        <FieldError id={id("email-error")} message={shown("email")} />
      </div>

      <div>
        <Label htmlFor={id("phone")} className="text-label text-muted-foreground">
          {en ? "PHONE NUMBER" : "TELEFON NUMARASI"}
        </Label>
        <Input
          id={id("phone")}
          name="phone"
          maxLength={40}
          type="tel"
          autoComplete="tel"
          value={values.phone}
          onChange={(e) => update("phone", e.target.value)}
          onBlur={() => blur("phone")}
          aria-invalid={Boolean(shown("phone"))}
          aria-describedby={shown("phone") ? id("phone-error") : undefined}
          className={fieldClass}
        />
        <FieldError id={id("phone-error")} message={shown("phone")} />
      </div>

      <div>
        <Label htmlFor={id("service")} className="text-label text-muted-foreground">
          {en ? "SERVICE" : "İLGİLENİLEN HİZMET"}
        </Label>
        <Combobox.Root
          items={en ? EN_OPTIONS : SERVICE_OPTIONS}
          value={
            en
              ? (EN_OPTIONS[SERVICE_OPTIONS.findIndex((item) => item === values.service)] ?? null)
              : values.service || null
          }
          onValueChange={(label) => {
            const value = en ? SERVICE_OPTIONS[EN_OPTIONS.indexOf(label ?? "")] : label;
            setTouched((t) => ({ ...t, service: true }));
            update("service", value ?? "");
            setErrors(validateContact({ ...values, service: value ?? "" }, en));
          }}
        >
          <div className="relative">
            <Combobox.Input
              id={id("service")}
              placeholder={en ? "Select a service" : "Hizmet seçin"}
              className="mt-2 h-12 w-full rounded-lg border border-foreground/30 bg-background/50 pl-3 pr-10 text-base shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-ring aria-invalid:border-foreground"
              aria-invalid={Boolean(shown("service"))}
              aria-describedby={shown("service") ? id("service-error") : undefined}
              onBlur={() => blur("service")}
            />
            <Combobox.Trigger
              className="absolute right-0 bottom-0 flex h-12 w-10 items-center justify-center"
              aria-label={en ? "Services" : "Hizmetler"}
            >
              <ChevronsUpDown className="size-4" />
            </Combobox.Trigger>
          </div>
          <Combobox.Portal>
            <Combobox.Positioner className="z-50 w-[var(--anchor-width)]" sideOffset={6}>
              <Combobox.Popup className="rounded-xl border bg-popover p-1 shadow-lg">
                <Combobox.Empty className="p-3 text-sm empty:hidden">
                  {en ? "No items found." : "Sonuç bulunamadı."}
                </Combobox.Empty>
                <Combobox.List className="max-h-64 overflow-y-auto">
                  {(item: string) => (
                    <Combobox.Item
                      key={item}
                      value={item}
                      className="flex cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-3 text-sm data-highlighted:bg-accent"
                    >
                      {item}
                      <Combobox.ItemIndicator>
                        <Check className="size-4" />
                      </Combobox.ItemIndicator>
                    </Combobox.Item>
                  )}
                </Combobox.List>
              </Combobox.Popup>
            </Combobox.Positioner>
          </Combobox.Portal>
        </Combobox.Root>
        <FieldError id={id("service-error")} message={shown("service")} />
      </div>

      <div className="md:col-span-2">
        <Label htmlFor={id("message")} className="text-label text-muted-foreground">
          {en ? "PROJECT DESCRIPTION" : "PROJE AÇIKLAMASI"}
        </Label>
        <Textarea
          id={id("message")}
          name="message"
          maxLength={4000}
          rows={6}
          value={values.message}
          onChange={(e) => update("message", e.target.value)}
          onBlur={() => blur("message")}
          aria-invalid={Boolean(shown("message"))}
          aria-describedby={shown("message") ? id("message-error") : undefined}
          className={cn(fieldClass, "h-auto min-h-44 resize-y py-4 leading-relaxed")}
        />
        <FieldError id={id("message-error")} message={shown("message")} />
      </div>

      <div className="flex flex-col gap-6 md:col-span-2 md:flex-row md:items-center md:justify-between">
        <button
          type="submit"
          disabled={busy}
          className="group inline-flex h-16 cursor-pointer items-center justify-between gap-6 rounded-full bg-primary pr-3 pl-8 text-base font-medium text-primary-foreground transition-colors hover:bg-foreground md:min-w-64"
        >
          {en ? "Send message" : "Mesaj Gönder"}
          <span className="flex size-10 items-center justify-center rounded-full bg-primary-foreground text-primary transition-transform duration-500 group-hover:rotate-45">
            <ArrowUpRight className="size-5" aria-hidden="true" />
          </span>
        </button>
        <div role="status" aria-live="polite" className="min-h-6 max-w-md">
          {failed ? (
            <p>
              {en
                ? "Could not send your message. Please try again."
                : "Mesaj gönderilemedi. Lütfen tekrar deneyin."}
            </p>
          ) : notice ? (
            <p className="flex items-start gap-2 text-sm leading-relaxed text-foreground">
              <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              {en ? "Your message has been received." : "Mesajınız alındı."}
            </p>
          ) : null}
        </div>
      </div>
    </form>
  );
}
