"use client";
import { save } from "@/lib/admin-client";
import { changeProject } from "@/lib/server/actions";

import { useSearchParams } from "next/navigation";

import Link from "next/link";
import {
  FolderKanban,
  LayoutGrid,
  List,
  MoreHorizontal,
  Plus,
  Search,
  SearchX,
} from "lucide-react";
import { z } from "zod";

import { EmptyState } from "@/components/admin/EmptyState";
import { PageHeader } from "@/components/admin/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

import { PROJECT_CATEGORIES } from "@/lib/site";
import type { Project } from "@/lib/types";

const searchSchema = z.object({
  q: z.string().optional(),
  category: z.string().optional(),
  status: z.string().optional(),
  view: z.string().optional(),
});

function statusLabel(project: Project) {
  return project.status === "published" ? "Yayında" : "Taslak";
}

function RowActions({ project }: { project: Project }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={`${project.name} işlemleri`}>
          <MoreHorizontal aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem asChild>
          <Link href={`/admin/projects/${project.id}/edit#preview`}>Önizle</Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href={`/admin/projects/${project.id}/edit`}>Düzenle</Link>
        </DropdownMenuItem>
        {project.status === "published" ? (
          <DropdownMenuItem onSelect={() => save(changeProject(project.id, "draft"))}>
            Yayından kaldır
          </DropdownMenuItem>
        ) : (
          <DropdownMenuItem onSelect={() => save(changeProject(project.id, "published"))}>
            Yayınla
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onSelect={() => {
            if (window.confirm("Proje silinsin mi?")) void save(changeProject(project.id, null));
          }}
        >
          Sil
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function ProjectsPage({ projects }: { projects: Project[] }) {
  const params = useSearchParams();
  const search = searchSchema.parse(Object.fromEntries(params));
  const view = search.view === "grid" ? "grid" : "list";

  const setSearch = (patch: z.infer<typeof searchSchema>) => {
    const next = { ...search, ...patch };

    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(next)) if (value) params.set(key, value);
    window.history.replaceState(null, "", params.size ? "?" + params : window.location.pathname);
  };

  const q = (search.q ?? "").toLocaleLowerCase("tr");
  const filtered = projects.filter(
    (p) =>
      (!q || `${p.name} ${p.businessName}`.toLocaleLowerCase("tr").includes(q)) &&
      (!search.category || p.category === search.category) &&
      (!search.status || p.status === search.status),
  );

  const empty =
    projects.length === 0 ? (
      <EmptyState
        icon={FolderKanban}
        title="Henüz proje eklenmedi."
        description="İlk projenizi ekleyerek sitedeki vitrini oluşturmaya başlayın."
        action={
          <Button asChild>
            <Link href="/admin/projects/new">
              <Plus aria-hidden="true" />
              İlk projeyi ekle
            </Link>
          </Button>
        }
      />
    ) : (
      <EmptyState
        icon={SearchX}
        title="Eşleşen proje bulunamadı."
        description="Arama metnini veya filtreleri değiştirmeyi deneyin."
      />
    );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Projeler"
        description="Sitedeki proje vitrininde gösterilen çalışmaları yönetin."
        actions={
          <Button asChild>
            <Link href="/admin/projects/new">
              <Plus aria-hidden="true" />
              Yeni Proje
            </Link>
          </Button>
        }
      />

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            aria-label="Projelerde ara"
            placeholder="Proje veya işletme adı ara"
            value={search.q ?? ""}
            onChange={(e) => setSearch({ q: e.target.value || undefined })}
            className="bg-card pl-9"
          />
        </div>
        <div className="grid grid-cols-2 gap-3 sm:flex">
          <Select
            value={search.category ?? "all"}
            onValueChange={(v) => setSearch({ category: v === "all" ? undefined : v })}
          >
            <SelectTrigger aria-label="Kategori filtresi" className="bg-card sm:w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tüm kategoriler</SelectItem>
              {PROJECT_CATEGORIES.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={search.status ?? "all"}
            onValueChange={(v) => setSearch({ status: v === "all" ? undefined : v })}
          >
            <SelectTrigger aria-label="Yayın durumu filtresi" className="bg-card sm:w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tüm durumlar</SelectItem>
              <SelectItem value="published">Yayında</SelectItem>
              <SelectItem value="draft">Taslak</SelectItem>
            </SelectContent>
          </Select>
          <ToggleGroup
            type="single"
            value={view}
            onValueChange={(v) => {
              if (v) setSearch({ view: v === "grid" ? "grid" : undefined });
            }}
            aria-label="Görünüm"
            className="col-span-2 justify-start"
          >
            <ToggleGroupItem value="list" aria-label="Liste görünümü" className="bg-card">
              <List aria-hidden="true" />
            </ToggleGroupItem>
            <ToggleGroupItem value="grid" aria-label="Izgara görünümü" className="bg-card">
              <LayoutGrid aria-hidden="true" />
            </ToggleGroupItem>
          </ToggleGroup>
        </div>
      </div>

      {view === "list" ? (
        <div className="rounded-md border bg-card">
          <Table className="min-w-[52rem]">
            <TableHeader>
              <TableRow>
                <TableHead className="w-20">Logo</TableHead>
                <TableHead>Proje adı</TableHead>
                <TableHead>Kategori</TableHead>
                <TableHead>Yayın durumu</TableHead>
                <TableHead>Sıra</TableHead>
                <TableHead>Oluşturulma tarihi</TableHead>
                <TableHead className="w-16 text-right">İşlemler</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((project) => (
                <TableRow key={project.id}>
                  <TableCell>
                    {project.logoUrl ? (
                      <img
                        src={project.logoUrl}
                        alt={`${project.businessName} logosu`}
                        className="size-9 object-contain"
                      />
                    ) : (
                      <span aria-hidden="true" className="block size-9 rounded-full border" />
                    )}
                  </TableCell>
                  <TableCell className="font-medium">{project.name}</TableCell>
                  <TableCell>{project.category}</TableCell>
                  <TableCell>
                    <Badge variant={project.status === "published" ? "default" : "outline"}>
                      {statusLabel(project)}
                    </Badge>
                  </TableCell>
                  <TableCell className="tabular-nums">{project.order}</TableCell>
                  <TableCell>{new Date(project.createdAt).toLocaleDateString("tr-TR")}</TableCell>
                  <TableCell className="text-right">
                    <RowActions project={project} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {filtered.length === 0 ? <div className="border-t">{empty}</div> : null}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-md border bg-card">{empty}</div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((project) => (
            <li key={project.id} className="rounded-md border bg-card p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-display text-lg font-bold tracking-tight">
                    {project.name}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">{project.category}</p>
                </div>
                <RowActions project={project} />
              </div>
              <Badge
                variant={project.status === "published" ? "default" : "outline"}
                className="mt-6"
              >
                {statusLabel(project)}
              </Badge>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
