"use client";

import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";

export default function LearnPage() {
  const t = useTranslations("learn");
  return (
    <div className="px-4 pt-5">
      <h1 className="brand text-3xl">{t("title")}</h1>
      <p className="mt-2 text-sm text-[var(--charcoal)]/65">{t("subtitle")}</p>
      <div className="surface mt-6 p-5 text-center">
        <Badge className="bg-[var(--coral-soft)] text-[var(--coral-dark)]">{t("soon")}</Badge>
        <p className="mt-3 text-sm text-[var(--charcoal)]/60">
          Phase 3: quizzes, XP, badges, SRS
        </p>
      </div>
    </div>
  );
}
