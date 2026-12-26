"use client";
import { save } from "@/lib/admin-client";
import { saveProject } from "@/lib/server/actions";
import Link from "next/link";
import { X } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";

import { DeviceMockups, ScreenImage } from "@/components/site/DeviceMockups";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useRouter } from "next/navigation";
import { PROJECT_CATEGORIES } from "@/lib/site";
import type { Project, ProjectStatus } from "@/lib/types";
import { isHttpUrl } from "@/lib/validation";
import { ImageUpload } from "./ImageUpload";
import { PageHeader, Panel } from "./PageHeader";

type ImageKey = "logo" | "desktop" | "mobile";

export function ProjectForm({ mode, project }: { mode: "create" | "edit"; project?: Project }) {
  const [name, setName] = useState(project?.name ?? "");
  const [business, setBusiness] = useState(project?.businessName ?? "");
  const [category, setCategory] = useState(project?.category ?? "");
  const [description, setDescription] = useState(project?.description ?? "");
  const [technologies, setTechnologies] = useState<string[]>(project?.technologies ?? []);
  const [techDraft, setTechDraft] = useState("");
  const [liveUrl, setLiveUrl] = useState(project?.liveUrl ?? "");
  const [order, setOrder] = useState(String(project?.order ?? 1));
  const [status, setStatus] = useState<ProjectStatus>(project?.status ?? "draft");
  const [errors, setErrors] = useState<{ name?: string; liveUrl?: string }>({});
  const [images, setImages] = useState<Record<ImageKey, string | null>>({
    logo: project?.logoUrl ?? null,
    desktop: project?.desktopImageUrl ?? null,
    mobile: project?.mobileImageUrl ?? null,
  });

  // Temporary in-browser previews; released when replaced or on leaving the page.
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const files = useRef<Partial<Record<ImageKey, File | null>>>({});
  const objectUrls = useRef<Partial<Record<ImageKey, string>>>({});
  useEffect(() => {
    const urls = objectUrls.current;
    return () => {
      Object.values(urls).forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const selectImage = (key: ImageKey, file: File | null) => {
    files.current[key] = file;
    const old = objectUrls.current[key];
    if (old) {
      URL.revokeObjectURL(old);
      delete objectUrls.current[key];
    }
    if (!file) {
      setImages((prev) => ({ ...prev, [key]: null }));
      return;
    }
    const url = URL.createObjectURL(file);
    objectUrls.current[key] = url;
    setImages((prev) => ({ ...prev, [key]: url }));
  };

  const addTech = () => {
    const value = techDraft.trim();
    if (value && !technologies.includes(value)) setTechnologies([...technologies, value]);
    setTechDraft("");
  };

  const onTechKey = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      addTech();
    }
  };

  const validate = () => {
    const found: { name?: string; liveUrl?: string } = {};
    if (!name.trim()) found.name = "Proje adı gerekli.";
    if (liveUrl.trim() && !isHttpUrl(liveUrl))
      found.liveUrl = "https:// ile başlayan geçerli bir adres yazın.";
    setErrors(found);
    return Object.keys(found).length === 0;
  };

  const attempt = async (status: ProjectStatus) => {
    if (busy || !validate()) return;
    setBusy(true);
    const { logo, desktop, mobile } = files.current;
    const ok = await save(
      saveProject(
        project?.id ?? null,
        {
          name,
          businessName: business,
          category: category as (typeof PROJECT_CATEGORIES)[number] | "",
          description,
          technologies,
          liveUrl: liveUrl.trim() || null,
          order: Number(order),
          status,
        },
        { logoUrl: logo, desktopImageUrl: desktop, mobileImageUrl: mobile },
      ),
    );
    if (ok) router.push("/admin/projects");
    else setBusy(false);
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    attempt(status);
  };

  return (
    <form noValidate onSubmit={onSubmit} className="space-y-8">
      <PageHeader
        title={mode === "create" ? "Yeni Proje" : "Projeyi Düzenle"}
        description="Proje bilgilerini ve ekran görüntülerini hazırlayın; önizleme sitedeki vitrinle aynı maketleri kullanır."
      />

      <div className="grid grid-cols-1 gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,26rem)]">
        <div className="space-y-6">
          <Panel title="Genel bilgiler">
            <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2">
              <div>
                <Label htmlFor="project-name">Proje adı</Label>
                <Input
                  id="project-name"
                  maxLength={150}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? "project-name-error" : undefined}
                  className="mt-2 aria-invalid:border-foreground"
                />
                {errors.name ? (
                  <p id="project-name-error" className="mt-2 text-xs font-medium">
                    {errors.name}
                  </p>
                ) : null}
              </div>
              <div>
                <Label htmlFor="project-business">İşletme adı</Label>
                <Input
                  id="project-business"
                  maxLength={200}
                  value={business}
                  onChange={(e) => setBusiness(e.target.value)}
                  className="mt-2"
                />
              </div>
              <div>
                <Label htmlFor="project-category">Proje kategorisi</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger id="project-category" className="mt-2">
                    <SelectValue placeholder="Kategori seçin" />
                  </SelectTrigger>
                  <SelectContent>
                    {PROJECT_CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="project-url">Canlı web sitesi URL</Label>
                <Input
                  id="project-url"
                  type="url"
                  inputMode="url"
                  value={liveUrl}
                  onChange={(e) => setLiveUrl(e.target.value)}
                  aria-invalid={Boolean(errors.liveUrl)}
                  aria-describedby={errors.liveUrl ? "project-url-error" : undefined}
                  className="mt-2 aria-invalid:border-foreground"
                />
                {errors.liveUrl ? (
                  <p id="project-url-error" className="mt-2 text-xs font-medium">
                    {errors.liveUrl}
                  </p>
                ) : null}
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="project-description">Kısa açıklama</Label>
                <Textarea
                  id="project-description"
                  maxLength={6000}
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="mt-2"
                />
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="project-tech">Kullanılan teknolojiler</Label>
                <div className="mt-2 flex gap-2">
                  <Input
                    id="project-tech"
                    value={techDraft}
                    onChange={(e) => setTechDraft(e.target.value)}
                    onKeyDown={onTechKey}
                    aria-describedby="project-tech-hint"
                  />
                  <Button type="button" variant="outline" onClick={addTech}>
                    Ekle
                  </Button>
                </div>
                <p id="project-tech-hint" className="mt-2 text-xs text-muted-foreground">
                  Her teknolojiyi yazıp Enter'a basın.
                </p>
                {technologies.length > 0 ? (
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {technologies.map((tech) => (
                      <li
                        key={tech}
                        className="inline-flex items-center gap-1 rounded-full border py-1 pr-1 pl-3 text-xs font-medium"
                      >
                        {tech}
                        <button
                          type="button"
                          aria-label={`${tech} etiketini kaldır`}
                          onClick={() => setTechnologies(technologies.filter((t) => t !== tech))}
                          className="flex size-5 cursor-pointer items-center justify-center rounded-full hover:bg-accent"
                        >
                          <X className="size-3" aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </div>
          </Panel>

          <Panel title="Görsel yönetimi" description="Görsel başına en fazla 5 MB.">
            <div className="grid grid-cols-1 gap-5 p-5 md:grid-cols-3">
              <ImageUpload
                label="İşletme logosu"
                hint="SVG, PNG veya WebP"
                accept="image/svg+xml,image/png,image/webp"
                preview={images.logo}
                onSelect={(file) => selectImage("logo", file)}
              />
              <ImageUpload
                label="Masaüstü ekran görüntüsü"
                hint="Önerilen oran 16:9"
                accept="image/png,image/jpeg,image/webp"
                preview={images.desktop}
                onSelect={(file) => selectImage("desktop", file)}
              />
              <ImageUpload
                label="Mobil ekran görüntüsü"
                hint="Önerilen oran 9:19.5"
                accept="image/png,image/jpeg,image/webp"
                preview={images.mobile}
                onSelect={(file) => selectImage("mobile", file)}
              />
            </div>
          </Panel>

          <Panel title="Yayın ayarları">
            <div className="grid gap-6 p-5 sm:grid-cols-2">
              <fieldset>
                <legend className="text-sm font-medium">Yayın durumu</legend>
                <RadioGroup
                  value={status}
                  onValueChange={(value) =>
                    setStatus(value === "published" ? "published" : "draft")
                  }
                  className="mt-3 gap-3"
                >
                  <div className="flex items-center gap-3">
                    <RadioGroupItem id="status-draft" value="draft" />
                    <Label htmlFor="status-draft" className="font-normal">
                      Taslak
                    </Label>
                  </div>
                  <div className="flex items-center gap-3">
                    <RadioGroupItem id="status-published" value="published" />
                    <Label htmlFor="status-published" className="font-normal">
                      Yayında
                    </Label>
                  </div>
                </RadioGroup>
              </fieldset>
              <div>
                <Label htmlFor="project-order">Görüntülenme sırası</Label>
                <Input
                  id="project-order"
                  max={100000}
                  type="number"
                  min={1}
                  inputMode="numeric"
                  value={order}
                  onChange={(e) => setOrder(e.target.value)}
                  className="mt-2 max-w-32"
                />
                <p className="mt-2 text-xs text-muted-foreground">
                  Küçük sayı vitrinde daha önce gösterilir.
                </p>
              </div>
            </div>
          </Panel>
        </div>

        <aside className="xl:sticky xl:top-24 xl:self-start">
          <div id="preview" className="scroll-mt-24" />
          <Panel title="Canlı önizleme" description="Sitedeki proje vitrini görünümü">
            <div className="p-5">
              <DeviceMockups
                desktop={
                  images.desktop ? (
                    <ScreenImage src={images.desktop} alt="Masaüstü ekran görüntüsü önizlemesi" />
                  ) : undefined
                }
                mobile={
                  images.mobile ? (
                    <ScreenImage src={images.mobile} alt="Mobil ekran görüntüsü önizlemesi" />
                  ) : undefined
                }
              />
              <div className="mt-6 flex items-start gap-4 border-t pt-5">
                {images.logo ? (
                  <img
                    src={images.logo}
                    alt="Logo önizlemesi"
                    className="size-12 shrink-0 object-contain"
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className="size-12 shrink-0 rounded-full border border-dashed border-foreground/30"
                  />
                )}
                <div className="min-w-0">
                  <p className="truncate font-display text-lg font-bold tracking-tight">
                    {name.trim() || "Proje adı"}
                  </p>
                  <p className="mt-1 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                    {description.trim() || "Kısa açıklama burada görünecek."}
                  </p>
                </div>
              </div>
            </div>
          </Panel>
        </aside>
      </div>

      <div className="flex flex-col-reverse gap-2 border-t pt-6 sm:flex-row sm:justify-end">
        <Button asChild variant="ghost">
          <Link href="/admin/projects">İptal</Link>
        </Button>
        <Button disabled={busy} type="button" variant="outline" onClick={() => attempt("draft")}>
          Taslak Kaydet
        </Button>
        <Button type="submit" disabled={busy}>
          {status === "published" ? "Projeyi Yayınla" : "Kaydet"}
        </Button>
      </div>
    </form>
  );
}
