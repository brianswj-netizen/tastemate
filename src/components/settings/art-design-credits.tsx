"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { DESIGN_TOKEN_SWATCHES } from "@/styles/design-tokens";

const ARTMAJEUR_URL =
  "https://www.artmajeur.com/kazuhiro-higashi/en/artworks/20475547/flowers-of-the-night";

/**
 * ArtMajeur artwork thumbnail is NOT embedded: redistribution/hotlink rights
 * are unclear without artist/platform license. Palette swatches only + link out.
 * Inspiration: Kazuhiro Higashi — Flowers of the Night (not Hockney).
 */
const SWATCHES = DESIGN_TOKEN_SWATCHES;

export function ArtDesignCredits() {
  const t = useTranslations("credits");
  const [open, setOpen] = useState(false);

  return (
    <div className="surface p-3 space-y-3">
      <div>
        <p className="text-xs text-[var(--charcoal)]/50">{t("section")}</p>
        <h2 className="mt-1 text-sm font-semibold">{t("title")}</h2>
        <p className="mt-1 text-sm text-[var(--charcoal)]/75">
          {t("artist")}: <span className="font-medium">Kazuhiro Higashi</span>
        </p>
      </div>

      <div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-auto px-0 py-1 text-left text-sm font-semibold text-[var(--coral-dark)]"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
        >
          {t("inspirationTitle")} {open ? "▴" : "▾"}
        </Button>
        {open && (
          <p className="mt-1 text-sm leading-relaxed text-[var(--charcoal)]/70">
            {t("inspirationBody")}
          </p>
        )}
      </div>

      <a
        href={ARTMAJEUR_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-11 items-center text-sm font-semibold text-[var(--coral)] underline-offset-2 hover:underline"
      >
        {t("artmajeurLink")}
      </a>

      <p className="text-xs leading-relaxed text-[var(--charcoal)]/55">{t("disclaimer")}</p>

      <div>
        <p className="text-xs text-[var(--charcoal)]/50">{t("palette")}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {SWATCHES.map((s) => (
            <div key={s.hex} className="flex flex-col items-center gap-1">
              <span
                className="h-7 w-7 rounded-md border border-[var(--charcoal)]/10"
                style={{ backgroundColor: s.hex }}
                title={`${s.name} ${s.hex}`}
                aria-label={`${s.name} ${s.hex}`}
              />
              <span className="text-[9px] text-[var(--charcoal)]/45">{s.hex}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
