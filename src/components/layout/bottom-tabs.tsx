"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Camera, Compass, NotebookPen, UserRound } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

const TABS = [
  { key: "scan", href: "", icon: Camera },
  { key: "explore", href: "/explore", icon: Compass },
  { key: "learn", href: "/learn", icon: BookOpen },
  { key: "journal", href: "/journal", icon: NotebookPen },
  { key: "my", href: "/my", icon: UserRound },
] as const;

export function BottomTabs({ locale }: { locale: string }) {
  const t = useTranslations("tabs");
  const pathname = usePathname();
  const base = `/${locale}`;

  return (
    <nav
      className="fixed bottom-0 left-1/2 z-40 w-full max-w-[480px] -translate-x-1/2 border-t border-black/5 bg-[color-mix(in_srgb,white_88%,var(--cream))] backdrop-blur-md"
      style={{ paddingBottom: "var(--safe-bottom)" }}
      aria-label="Primary"
    >
      <ul className="grid grid-cols-5 px-1 pt-1" style={{ height: "var(--tab-h)" }}>
        {TABS.map((tab) => {
          const href = `${base}${tab.href}`;
          const active =
            tab.href === ""
              ? pathname === base || pathname === `${base}/` || pathname.startsWith(`${base}/scan`) || pathname.startsWith(`${base}/food`) || pathname.startsWith(`${base}/recommendations`) || pathname.startsWith(`${base}/order`) || pathname.startsWith(`${base}/onboarding`)
              : pathname.startsWith(href);
          const Icon = tab.icon;
          return (
            <li key={tab.key} className="flex">
              <Link
                href={href || base}
                className={cn(
                  "flex flex-1 flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-medium transition-colors",
                  active ? "text-[var(--coral)]" : "text-[var(--charcoal)]/55",
                )}
              >
                <Icon
                  className={cn("h-5 w-5 transition-transform", active && "scale-110")}
                  strokeWidth={active ? 2.4 : 2}
                />
                <span>{t(tab.key)}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
