"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { logout } from "@/lib/server/actions";
import {
  Bell,
  ExternalLink,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Settings,
  Share2,
  User,
  type LucideIcon,
} from "lucide-react";
import { Fragment, useState, type ReactNode } from "react";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { BrandLogo } from "@/components/BrandLogo";

type AdminPath =
  "/admin" | "/admin/projects" | "/admin/messages" | "/admin/social-links" | "/admin/settings";

const NAV: { to: AdminPath; label: string; icon: LucideIcon; exact: boolean }[] = [
  { to: "/admin", label: "Genel Bakış", icon: LayoutDashboard, exact: true },
  { to: "/admin/projects", label: "Projeler", icon: FolderKanban, exact: false },
  { to: "/admin/messages", label: "Mesajlar", icon: MessageSquare, exact: false },
  { to: "/admin/social-links", label: "Sosyal Bağlantılar", icon: Share2, exact: false },
  { to: "/admin/settings", label: "Hesap Ayarları", icon: Settings, exact: false },
];

const itemClass =
  "flex h-10 items-center gap-3 rounded-md px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground data-[status=active]:bg-primary data-[status=active]:text-primary-foreground";

function crumbs(pathname: string): string[] {
  const path = pathname.replace(/\/$/, "") || "/admin";
  if (path === "/admin") return ["Genel Bakış"];
  if (path === "/admin/projects") return ["Projeler"];
  if (path === "/admin/projects/new") return ["Projeler", "Yeni Proje"];
  if (path.startsWith("/admin/projects/")) return ["Projeler", "Düzenle"];
  if (path === "/admin/messages") return ["Mesajlar"];
  if (path === "/admin/social-links") return ["Sosyal Bağlantılar"];
  if (path === "/admin/settings") return ["Hesap Ayarları"];
  return [];
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const close = () => onNavigate?.();
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center border-b border-sidebar-border px-5">
        <Link href="/admin" onClick={close} className="text-lg">
          <BrandLogo />
        </Link>
      </div>
      <nav aria-label="Yönetim menüsü" className="flex-1 space-y-1 overflow-y-auto p-3">
        <p className="text-label px-3 pt-3 pb-2 text-muted-foreground">YÖNETİM</p>
        {NAV.map((item) => (
          <Link
            key={item.to}
            href={item.to}
            onClick={close}
            data-status={
              pathname === item.to || (!item.exact && pathname.startsWith(item.to + "/"))
                ? "active"
                : undefined
            }
            className={itemClass}
          >
            <item.icon className="size-4" aria-hidden="true" />
            {item.label}
          </Link>
        ))}
      </nav>
      <div className="space-y-1 border-t border-sidebar-border p-3">
        <Link href="/" onClick={close} className={itemClass}>
          <ExternalLink className="size-4" aria-hidden="true" />
          Web Sitesini Görüntüle
        </Link>
        <button type="button" className={itemClass} onClick={() => logout()}>
          <LogOut className="size-4" aria-hidden="true" />
          Çıkış Yap
        </button>
      </div>
    </div>
  );
}

export function AdminShell({
  children,
  name,
  avatar,
  count,
}: {
  children: ReactNode;
  name: string;
  avatar: string | null;
  count: number;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const trail = crumbs(pathname);

  return (
    <div className="min-h-svh bg-secondary">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-sidebar-border bg-sidebar lg:block">
        <SidebarContent />
      </aside>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" className="w-72 bg-sidebar p-0">
          <SheetTitle className="sr-only">Yönetim menüsü</SheetTitle>
          <SidebarContent onNavigate={() => setOpen(false)} />
        </SheetContent>
      </Sheet>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b bg-background/85 px-4 backdrop-blur-md md:px-8">
          <Button
            variant="outline"
            size="icon"
            className="lg:hidden"
            aria-label="Menüyü aç"
            onClick={() => setOpen(true)}
          >
            <Menu aria-hidden="true" />
          </Button>

          <Breadcrumb className="min-w-0 flex-1">
            <BreadcrumbList className="flex-nowrap">
              <BreadcrumbItem className="hidden sm:inline-flex">Yönetim</BreadcrumbItem>
              {trail.map((label, i) => (
                <Fragment key={label}>
                  <BreadcrumbSeparator className={i === 0 ? "hidden sm:block" : undefined} />
                  <BreadcrumbItem className="min-w-0">
                    {i === trail.length - 1 ? (
                      <BreadcrumbPage className="truncate font-medium">{label}</BreadcrumbPage>
                    ) : (
                      <span className="truncate">{label}</span>
                    )}
                  </BreadcrumbItem>
                </Fragment>
              ))}
            </BreadcrumbList>
          </Breadcrumb>

          <Popover>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Bildirimler">
                <Bell aria-hidden="true" />
                {count > 0 && <span>{count}</span>}
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-72 max-w-[90vw] text-center">
              <Bell className="mx-auto size-5" strokeWidth={1.4} aria-hidden="true" />
              {count ? (
                <Link href="/admin/messages?status=new" className="block mt-3 font-medium">
                  {count} yeni mesaj
                </Link>
              ) : (
                <p className="mt-3 text-sm font-medium">Bildirim bulunmuyor</p>
              )}
            </PopoverContent>
          </Popover>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="flex cursor-pointer items-center gap-3 rounded-full p-1 hover:bg-accent sm:pr-4"
                aria-label="Yönetici menüsü"
              >
                <span className="flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  {avatar ? (
                    <img src={avatar} className="size-full rounded-full object-cover" alt="" />
                  ) : (
                    <User className="size-4" aria-hidden="true" />
                  )}
                </span>
                <span className="hidden text-sm font-medium sm:block max-w-32 truncate">
                  {name}
                </span>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              <DropdownMenuLabel>Yönetici hesabı</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/admin/settings">
                  <Settings aria-hidden="true" />
                  Hesap Ayarları
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <button
                  type="button"
                  className="cursor-pointer flex items-center gap-2"
                  onClick={() => logout()}
                >
                  <LogOut aria-hidden="true" />
                  Çıkış Yap
                </button>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button asChild variant="outline" size="sm" className="hidden md:inline-flex">
            <button
              type="button"
              className="cursor-pointer flex items-center gap-2"
              onClick={() => logout()}
            >
              <LogOut aria-hidden="true" />
              Çıkış Yap
            </button>
          </Button>
        </header>

        <main className="mx-auto max-w-7xl px-4 py-8 md:px-8 md:py-10">{children}</main>
      </div>
    </div>
  );
}
