"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { TasteHubRow } from "@/services/taste-profile-status";
import { cn } from "@/lib/utils";

const STATUS_KEY: Record<TasteHubRow["status"], string> = {
  empty: "statusEmpty",
  in_progress: "statusProgress",
  done: "statusDone",
  skipped: "statusSkipped",
};

const ROW_TITLE: Record<string, string> = {
  food: "rowFood",
  avoid: "rowAvoid",
  drink: "rowDrink",
  budget: "rowBudget",
  situation: "rowSituation",
  allergies: "rowAllergies",
  companions: "rowCompanions",
  language: "rowLanguage",
};

type Props = {
  rows: TasteHubRow[];
};

export function TasteProfileHub({ rows }: Props) {
  const t = useTranslations("tasteHub");

  return (
    <section className="surface p-3">
      <p className="text-xs text-[var(--charcoal)]/50">{t("eyebrow")}</p>
      <h2 className="brand mt-0.5 text-xl">{t("title")}</h2>
      <p className="mt-1 text-sm text-[var(--charcoal)]/65">{t("subtitle")}</p>

      <ul className="mt-3 space-y-1.5">
        {rows.map((row) => (
          <li key={row.id}>
            <Link
              href={row.href}
              className={cn(
                "flex items-center gap-2 rounded-xl border border-black/8 bg-white/70 px-2.5 py-2",
                "hover:border-black/15",
              )}
            >
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">
                  {t(ROW_TITLE[row.id] ?? "rowFood")}
                </p>
                <div className="mt-0.5 flex flex-wrap items-center gap-1">
                  <Badge className="bg-black/5 text-[10px]">
                    {t(STATUS_KEY[row.status])}
                  </Badge>
                  {row.provenance === "explicit" && (
                    <Badge className="bg-[var(--landscape-soft)] text-[var(--landscape)] text-[10px]">
                      {t("explicit")}
                    </Badge>
                  )}
                  {row.provenance === "inferred" && (
                    <Badge className="bg-[var(--dusty-pink-soft)] text-[var(--charcoal)]/70 text-[10px]">
                      {t("inferred")}
                    </Badge>
                  )}
                  {row.detail ? (
                    <span className="truncate text-[11px] text-[var(--charcoal)]/45">
                      {row.detail}
                    </span>
                  ) : null}
                </div>
              </div>
              <Button asChild size="sm" variant="ghost" className="min-h-8 shrink-0 px-2">
                <span>{t("open")}</span>
              </Button>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
