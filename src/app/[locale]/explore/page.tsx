"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { catalogStats, getFilledFoods } from "@/data/foods/catalog";
import { resolveCatalogFoodImage } from "@/data/food-images/resolve-catalog-image";
import { Badge } from "@/components/ui/badge";
import { FoodImage } from "@/components/food/food-image";

export default function ExplorePage() {
  const t = useTranslations("explore");
  const locale = useLocale();
  const stats = catalogStats();
  const foods = getFilledFoods("JP");

  return (
    <div className="px-4 pt-5 pb-6">
      <h1 className="brand text-3xl">{t("title")}</h1>
      <p className="mt-1 text-sm text-[var(--charcoal)]/65">{t("subtitle")}</p>
      <p className="mt-2 text-xs text-[var(--charcoal)]/50">
        Catalog {stats.total} · filled {stats.filled} (JP {stats.byCountry.JP})
      </p>

      <div className="mt-4 space-y-2">
        {foods.map((f) => {
          const image = resolveCatalogFoodImage(f);
          const title = locale === "en" ? f.names.en : f.names.ko;
          return (
            <Link
              key={f.id}
              href={`/${locale}/food/${f.id}`}
              className="surface flex gap-3 overflow-hidden p-2 pr-3"
            >
              <FoodImage
                image={image}
                alt={title}
                aspectClassName="aspect-square"
                className="h-16 w-16 shrink-0 rounded-xl"
                sizes="64px"
              />
              <div className="min-w-0 flex-1 py-1">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-xs text-[var(--charcoal)]/50">{f.names.local}</p>
                    <p className="truncate font-semibold">{title}</p>
                  </div>
                  <Badge className="shrink-0 bg-[var(--sage-soft)] text-[var(--sage)]">
                    {t("filled")}
                  </Badge>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
