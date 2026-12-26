"use client";
import { save } from "@/lib/admin-client";
import { changeMessage, retryTelegram } from "@/lib/server/actions";
import { useSearchParams } from "next/navigation";

import { Archive, Inbox, Search, SearchX, Trash2 } from "lucide-react";
import { useState } from "react";
import { z } from "zod";

import { EmptyState } from "@/components/admin/EmptyState";
import { PageHeader } from "@/components/admin/PageHeader";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { MESSAGE_STATUS_LABELS, SERVICE_OPTIONS } from "@/lib/site";
import type { Message, MessageStatus } from "@/lib/types";

const searchSchema = z.object({
  q: z.string().optional(),
  status: z.string().optional(),
  service: z.string().optional(),
  range: z.string().optional(),
});

const STATUSES = Object.keys(MESSAGE_STATUS_LABELS) as MessageStatus[];

const RANGES: { value: string; label: string; days: number }[] = [
  { value: "today", label: "Bugün", days: 1 },
  { value: "7", label: "Son 7 gün", days: 7 },
  { value: "30", label: "Son 30 gün", days: 30 },
];

function withinRange(message: Message, range: string | undefined) {
  const days = RANGES.find((r) => r.value === range)?.days;
  if (!days) return true;
  return Date.now() - new Date(message.createdAt).getTime() <= days * 86_400_000;
}

export function MessagesPage({ messages }: { messages: Message[] }) {
  const params = useSearchParams();
  const search = searchSchema.parse(Object.fromEntries(params));
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = messages.find((m) => m.id === selectedId) ?? null;
  const [deleting, setDeleting] = useState<Message | null>(null);

  const setSearch = (patch: z.infer<typeof searchSchema>) => {
    const next = { ...search, ...patch };

    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(next)) if (value) params.set(key, value);
    window.history.replaceState(null, "", params.size ? "?" + params : window.location.pathname);
  };

  async function change(status: MessageStatus | null) {
    if (selected && (await save(changeMessage(selected.id, status))) && !status)
      setSelectedId(null);
  }
  const q = (search.q ?? "").toLocaleLowerCase("tr");
  const filtered = messages.filter(
    (m) =>
      (!q || `${m.name} ${m.email} ${m.body}`.toLocaleLowerCase("tr").includes(q)) &&
      (!search.status || m.status === search.status) &&
      (!search.service || m.service === search.service) &&
      withinRange(m, search.range),
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Mesajlar"
        description="İletişim formundan gelen müşteri taleplerini buradan takip edin."
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_11rem_14rem_11rem]">
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            aria-label="Mesajlarda ara"
            placeholder="Ad, e-posta veya mesaj ara"
            value={search.q ?? ""}
            onChange={(e) => setSearch({ q: e.target.value || undefined })}
            className="bg-card pl-9"
          />
        </div>
        <Select
          value={search.status ?? "all"}
          onValueChange={(v) => setSearch({ status: v === "all" ? undefined : v })}
        >
          <SelectTrigger aria-label="Durum filtresi" className="bg-card">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tüm durumlar</SelectItem>
            {STATUSES.map((s) => (
              <SelectItem key={s} value={s}>
                {MESSAGE_STATUS_LABELS[s]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={search.service ?? "all"}
          onValueChange={(v) => setSearch({ service: v === "all" ? undefined : v })}
        >
          <SelectTrigger aria-label="Hizmet filtresi" className="bg-card">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tüm hizmetler</SelectItem>
            {SERVICE_OPTIONS.map((s) => (
              <SelectItem key={s} value={s}>
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={search.range ?? "all"}
          onValueChange={(v) => setSearch({ range: v === "all" ? undefined : v })}
        >
          <SelectTrigger aria-label="Tarih filtresi" className="bg-card">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tüm tarihler</SelectItem>
            {RANGES.map((r) => (
              <SelectItem key={r.value} value={r.value}>
                {r.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-md border bg-card">
        <Table className="min-w-[60rem]">
          <TableHeader>
            <TableRow>
              <TableHead>Gönderen</TableHead>
              <TableHead>E-posta</TableHead>
              <TableHead>Telefon</TableHead>
              <TableHead>Talep edilen hizmet</TableHead>
              <TableHead>Mesaj</TableHead>
              <TableHead>Gönderim tarihi</TableHead>
              <TableHead>Durum</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((message) => (
              <TableRow
                key={message.id}
                tabIndex={0}
                onClick={() => setSelectedId(message.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") setSelectedId(message.id);
                }}
                className="cursor-pointer"
              >
                <TableCell className="font-medium">{message.name}</TableCell>
                <TableCell>{message.email}</TableCell>
                <TableCell>{message.phone}</TableCell>
                <TableCell>{message.service}</TableCell>
                <TableCell className="max-w-64 truncate text-muted-foreground">
                  {message.body}
                </TableCell>
                <TableCell>{new Date(message.createdAt).toLocaleDateString("tr-TR")}</TableCell>
                <TableCell>
                  <Badge variant={message.status === "new" ? "default" : "outline"}>
                    {MESSAGE_STATUS_LABELS[message.status]}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {filtered.length === 0 ? (
          <div className="border-t">
            {messages.length === 0 ? (
              <EmptyState
                icon={Inbox}
                title="Henüz müşteri talebi bulunmuyor."
                description="Web siteniz üzerinden gönderilen talepler, burada görüntülenecektir."
              />
            ) : (
              <EmptyState
                icon={SearchX}
                title="Eşleşen mesaj bulunamadı."
                description="Arama metnini veya filtreleri değiştirmeyi deneyin."
              />
            )}
          </div>
        ) : null}
      </div>

      <Sheet open={Boolean(selected)} onOpenChange={(open) => !open && setSelectedId(null)}>
        <SheetContent className="flex w-full flex-col gap-6 overflow-y-auto sm:max-w-lg">
          {selected ? (
            <>
              <SheetHeader>
                <SheetTitle className="font-display text-2xl font-bold tracking-tight">
                  {selected.name}
                </SheetTitle>
                <SheetDescription>
                  {new Date(selected.createdAt).toLocaleString("tr-TR")} · {selected.service}
                </SheetDescription>
              </SheetHeader>
              <dl className="grid gap-4 border-y py-5 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-label text-muted-foreground">E-POSTA</dt>
                  <dd className="mt-2 break-all">{selected.email}</dd>
                </div>
                <div>
                  <dt className="text-label text-muted-foreground">TELEFON</dt>
                  <dd className="mt-2">{selected.phone}</dd>
                </div>
              </dl>
              <p className="flex-1 text-base leading-relaxed whitespace-pre-wrap wrap-anywhere">
                {selected.body}
              </p>
              <div>
                {selected.telegram && (
                  <div className="flex flex-wrap items-center gap-2 text-sm">
                    <span>
                      Telegram ·{" "}
                      {selected.telegram === "sent"
                        ? "Gönderildi"
                        : selected.telegram === "pending"
                          ? "Bekliyor"
                          : "Gönderilemedi"}
                    </span>
                    {selected.telegram === "failed" && (
                      <Button variant="outline" onClick={() => save(retryTelegram(selected.id))}>
                        Tekrar gönder
                      </Button>
                    )}
                  </div>
                )}
                <Label htmlFor="message-status">Mesaj durumu</Label>
                <Select value={selected.status} onValueChange={(v) => change(v as MessageStatus)}>
                  <SelectTrigger id="message-status" className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUSES.map((s) => (
                      <SelectItem key={s} value={s}>
                        {MESSAGE_STATUS_LABELS[s]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <SheetFooter className="gap-2 sm:justify-between">
                <Button variant="outline" onClick={() => change("archived")}>
                  <Archive aria-hidden="true" />
                  Arşivle
                </Button>
                <Button variant="outline" onClick={() => setDeleting(selected)}>
                  <Trash2 aria-hidden="true" />
                  Sil
                </Button>
              </SheetFooter>
            </>
          ) : null}
        </SheetContent>
      </Sheet>

      <AlertDialog open={deleting !== null} onOpenChange={(open) => !open && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Mesaj silinsin mi?</AlertDialogTitle>
            <AlertDialogDescription>
              Bu işlem geri alınamaz. Mesaj kalıcı olarak kaldırılır.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Vazgeç</AlertDialogCancel>
            <AlertDialogAction onClick={() => change(null)}>Sil</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
