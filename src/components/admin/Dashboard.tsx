"use client";
import type { Project, Message } from "@/lib/types";
import Link from "next/link";
import { FolderKanban, MessageSquare, Plus } from "lucide-react";

import { EmptyState } from "@/components/admin/EmptyState";
import { PageHeader, Panel } from "@/components/admin/PageHeader";
import { Button } from "@/components/ui/button";

export function Dashboard({ projects, messages }: { projects: Project[]; messages: Message[] }) {
  const stats = [
    { label: "TOPLAM PROJE", value: projects.length },
    { label: "YAYINDAKİ PROJELER", value: projects.filter((p) => p.status === "published").length },
    { label: "TASLAK PROJELER", value: projects.filter((p) => p.status === "draft").length },
    { label: "YENİ MESAJLAR", value: messages.filter((m) => m.status === "new").length },
    { label: "TOPLAM MESAJLAR", value: messages.length },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        title="Genel Bakış"
        description="Projelerinizin ve müşteri taleplerinizin özeti."
        actions={
          <Button asChild>
            <Link href="/admin/projects/new">
              <Plus aria-hidden="true" />
              Yeni Proje
            </Link>
          </Button>
        }
      />

      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-md border bg-border md:grid-cols-3 xl:grid-cols-5">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="flex flex-col-reverse gap-6 bg-card p-5 last:col-span-2 md:last:col-span-1"
          >
            <dd className="font-display text-5xl font-bold tracking-tight tabular-nums">
              {stat.value}
            </dd>
            <dt className="text-label text-muted-foreground">{stat.label}</dt>
          </div>
        ))}
      </dl>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Son Projeler">
          {projects.length ? (
            <ul className="divide-y">
              {projects.slice(0, 5).map((item) => (
                <li key={item.id}>
                  <Link className="block p-4 hover:bg-accent" href="/admin/projects">
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              icon={FolderKanban}
              title="Henüz proje eklenmedi."
              description="Eklediğiniz projeler burada listelenecek."
              action={
                <Button asChild variant="outline">
                  <Link href="/admin/projects/new">Yeni Proje</Link>
                </Button>
              }
            />
          )}
        </Panel>
        <Panel title="Son Mesajlar">
          {messages.length ? (
            <ul className="divide-y">
              {messages.slice(0, 5).map((item) => (
                <li key={item.id}>
                  <Link className="block p-4 hover:bg-accent" href="/admin/messages">
                    {item.name} · {item.service}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              icon={MessageSquare}
              title="Henüz müşteri talebi bulunmuyor."
              description="Web siteniz üzerinden gönderilen talepler, burada görüntülenecektir."
            />
          )}
        </Panel>
      </div>
    </div>
  );
}
