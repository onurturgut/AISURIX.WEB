"use client";
import { useState } from "react";
import { Mail } from "lucide-react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuLabel,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import type { SocialLink, SocialPlatform } from "@/lib/types";
import { useEnglish } from "./Language";

export const SOCIAL_META = {
  instagram: { label: "Instagram" },
  linkedin: { label: "LinkedIn" },
  whatsapp: { label: "WhatsApp" },
  github: { label: "GitHub" },
  email: { label: "E-posta" },
};
const platforms = ["instagram", "linkedin", "whatsapp", "github"] as const;

export function SocialIcon({ platform }: { platform: SocialPlatform }) {
  if (platform === "email") return <Mail className="size-5" />;
  return <img src={`/${platform}.png`} alt="" className="size-6 object-contain" />;
}

function href(links: SocialLink[], platform: SocialPlatform) {
  const link = links.find((l) => l.platform === platform);
  if (!link?.enabled || !link.value) return;
  if (platform === "whatsapp" && !/^https?:/i.test(link.value))
    return "https://wa.me/" + link.value.replace(/\D/g, "");
  return link.value;
}

export function SocialMenu({ links }: { links: SocialLink[] }) {
  const en = useEnglish();
  const [selected, setSelected] = useState<SocialPlatform[]>([]);
  const label = en ? "Social media" : "Sosyal medya";
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={label}
        className="flex cursor-pointer items-center -space-x-2 rounded-full py-1"
      >
        {platforms.slice(0, 3).map((platform) => (
          <Avatar key={platform} className="size-8 bg-white ring-2 ring-white">
            <AvatarImage src={`/${platform}.png`} alt={SOCIAL_META[platform].label} />
            <AvatarFallback className="bg-transparent text-xs">
              {SOCIAL_META[platform].label.slice(0, 2)}
            </AvatarFallback>
          </Avatar>
        ))}
        <span className="relative flex size-8 items-center justify-center rounded-full bg-neutral-100 text-sm font-medium text-neutral-500 ring-2 ring-white">
          +{platforms.length - 3}
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56 p-2">
        <DropdownMenuLabel>{label}</DropdownMenuLabel>
        {platforms.map((platform) => (
          <DropdownMenuCheckboxItem
            key={platform}
            className="gap-3 py-2 cursor-pointer"
            checked={selected.includes(platform)}
            onSelect={(event) => event.preventDefault()}
            onCheckedChange={(checked) =>
              setSelected((current) =>
                checked ? [...current, platform] : current.filter((item) => item !== platform),
              )
            }
          >
            <SocialIcon platform={platform} />
            {SOCIAL_META[platform].label}
          </DropdownMenuCheckboxItem>
        ))}
        {selected.length > 0 && <DropdownMenuSeparator />}
        {selected.map((platform) => {
          const url = href(links, platform);
          return url ? (
            <DropdownMenuItem asChild key={platform}>
              <a
                className="block rounded px-2 py-2 text-sm hover:bg-accent"
                href={url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {en ? "Open" : "Aç"} {SOCIAL_META[platform].label} ↗
              </a>
            </DropdownMenuItem>
          ) : (
            <p key={platform} className="px-2 py-1 text-xs text-muted-foreground">
              {SOCIAL_META[platform].label} · {en ? "Link unavailable" : "Bağlantı eklenmedi"}
            </p>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function SocialIcons({ links }: { links: SocialLink[] }) {
  const en = useEnglish();
  return (
    <ul className="flex items-center gap-3">
      {platforms.map((platform) => {
        const url = href(links, platform);
        const label = SOCIAL_META[platform].label;
        const style =
          "flex size-11 items-center justify-center" + (platform === "github" ? " invert" : "");
        return (
          <li key={platform}>
            {url ? (
              <a
                className={style + " hover:scale-110 transition-transform"}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
              >
                <SocialIcon platform={platform} />
              </a>
            ) : (
              <span
                className={style}
                role="img"
                aria-label={label + " · " + (en ? "Link unavailable" : "Bağlantı eklenmedi")}
              >
                <SocialIcon platform={platform} />
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
