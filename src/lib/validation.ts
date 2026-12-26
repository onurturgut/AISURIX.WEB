import type { ContactFormValues } from "./types";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isEmail(value: string): boolean {
  return EMAIL_RE.test(value.trim());
}

export function isPhone(value: string): boolean {
  const digits = value.replace(/\D/g, "");
  return digits.length >= 10 && digits.length <= 15 && /^[\d\s()+-]+$/.test(value.trim());
}

export function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value.trim());
    return (url.protocol === "https:" || url.protocol === "http:") && url.hostname.includes(".");
  } catch {
    return false;
  }
}

export type ContactErrors = Partial<Record<keyof ContactFormValues, string>>;

export function validateContact(values: ContactFormValues, en = false): ContactErrors {
  const errors: ContactErrors = {};
  if (values.name.trim().length < 3)
    errors.name = en ? "Enter your full name." : "Lütfen adınızı ve soyadınızı yazın.";
  if (!isEmail(values.email))
    errors.email = en ? "Enter a valid email address." : "Geçerli bir e-posta adresi yazın.";
  if (!isPhone(values.phone))
    errors.phone = en ? "Enter a valid phone number." : "Geçerli bir telefon numarası yazın.";
  if (!values.service) errors.service = en ? "Select a service." : "İlgilendiğiniz hizmeti seçin.";
  if (values.message.trim().length < 20)
    errors.message = en
      ? "Describe your project in at least 20 characters."
      : "Projenizi en az 20 karakterle anlatın.";
  return errors;
}
