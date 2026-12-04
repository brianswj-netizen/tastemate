"use client";

import { useTranslations } from "next-intl";

export function MockBanner({ show }: { show: boolean }) {
  const t = useTranslations("app");
  if (!show) return null;
  return (
    <div className="animate-fade-up mx-4 mt-3 rounded-xl bg-[var(--charcoal)] px-3 py-2 text-center text-[11px] font-medium tracking-wide text-[var(--cream)]">
      {t("mockBanner")}
    </div>
  );
}
