"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import {
  addJournalEntry,
  loadActiveDiningSession,
  loadJournal,
} from "@/lib/storage/demo-store";
import type { JournalEntry } from "@/types";

export default function JournalPage() {
  const t = useTranslations("journal");
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [foodName, setFoodName] = useState("");
  const [rating, setRating] = useState<number | undefined>(undefined);
  const [note, setNote] = useState("");
  const [photo, setPhoto] = useState<string | undefined>();

  useEffect(() => {
    setEntries(loadJournal());
    const s = loadActiveDiningSession();
    if (s?.orderItemIds[0]) {
      const item = s.items.find((i) => i.id === s.orderItemIds[0]);
      if (item) setFoodName(item.translatedName);
    }
  }, []);

  const save = () => {
    if (!foodName.trim()) return;
    const session = loadActiveDiningSession();
    const next = addJournalEntry({
      foodName: foodName.trim(),
      rating,
      note: note.trim() || undefined,
      photoDataUrl: photo,
      diningSessionId: session?.id,
    });
    setEntries(next);
    setNote("");
    setRating(undefined);
    setPhoto(undefined);
  };

  return (
    <div className="px-4 pt-5 pb-6">
      <h1 className="brand text-3xl">{t("title")}</h1>

      <div className="surface mt-4 space-y-3 p-3">
        <h2 className="text-sm font-semibold">{t("add")}</h2>
        <input
          className="min-h-11 w-full rounded-xl border border-black/10 px-3 text-sm"
          placeholder="Food name"
          value={foodName}
          onChange={(e) => setFoodName(e.target.value)}
        />
        <label className="block text-xs">
          {t("rating")}
          <input
            type="number"
            min={1}
            max={5}
            className="mt-1 min-h-11 w-full rounded-xl border border-black/10 px-3"
            value={rating ?? ""}
            onChange={(e) =>
              setRating(e.target.value ? Number(e.target.value) : undefined)
            }
          />
        </label>
        <textarea
          className="min-h-20 w-full rounded-xl border border-black/10 px-3 py-2 text-sm"
          placeholder={t("note")}
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
        <label className="block text-xs">
          {t("photo")}
          <input
            type="file"
            accept="image/*"
            className="mt-1 block w-full text-xs"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              const reader = new FileReader();
              reader.onload = () => setPhoto(String(reader.result));
              reader.readAsDataURL(f);
            }}
          />
        </label>
        <Button onClick={save}>{t("save")}</Button>
      </div>

      <div className="mt-6 space-y-2">
        {!entries.length && (
          <p className="text-sm text-[var(--charcoal)]/55">{t("empty")}</p>
        )}
        {entries.map((e) => (
          <article key={e.id} className="surface p-3">
            <div className="flex justify-between gap-2">
              <h3 className="font-semibold">{e.foodName}</h3>
              {e.rating != null && <span className="text-sm">{e.rating}★</span>}
            </div>
            {e.note && <p className="mt-1 text-sm text-[var(--charcoal)]/70">{e.note}</p>}
            {e.photoDataUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={e.photoDataUrl}
                alt=""
                className="mt-2 max-h-40 w-full rounded-xl object-cover"
              />
            )}
            <p className="mt-1 text-[10px] text-[var(--charcoal)]/40">
              {new Date(e.createdAt).toLocaleString()}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}
