"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Camera, Sparkles, Utensils } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MenuCard } from "@/components/scan/menu-card";
import { ZeroPromptBoardView } from "@/components/scan/zero-prompt-board";
import { useDiningSession } from "@/hooks/use-dining-session";
import { loadProfile } from "@/lib/storage/demo-store";
import { needsMealContextPrompt } from "@/services/session-situations";
import { labelForSituation } from "@/data/session/meal-situations";

export default function ScanHomePage() {
  const t = useTranslations();
  const locale = useLocale();
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [sheet, setSheet] = useState<{ title: string; body: string } | null>(null);
  const {
    hydrated,
    session,
    uiPrefs,
    board,
    scores,
    analyzing,
    error,
    analyzeSample,
    analyzeUpload,
    toggleOrder,
    toggleCompare,
    focus,
    endSession,
    newSession,
    setMode,
  } = useDiningSession();

  useEffect(() => {
    if (!hydrated) return;
    const p = loadProfile();
    if (!p.onboardingCompleted) {
      router.replace(`/${locale}/onboarding`);
    }
  }, [hydrated, locale, router]);

  if (!hydrated) {
    return <div className="p-6 text-sm text-[var(--charcoal)]/50">{t("common.loading")}</div>;
  }

  return (
    <div className="pb-4">
      <header className="px-4 pt-5">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--coral)]">
          {t("app.name")}
        </p>
        <h1 className="brand mt-1 text-3xl leading-none">{t("scan.title")}</h1>
        <p className="mt-2 max-w-[34ch] text-sm text-[var(--charcoal)]/65">
          {t("scan.subtitle")} · {t("app.slogan")}
        </p>
      </header>

      <section className="mx-4 mt-4 overflow-hidden rounded-[1.4rem] border border-black/5 bg-[linear-gradient(145deg,var(--sunset)_0%,color-mix(in_srgb,var(--sunset)_85%,var(--dusty-pink))_55%,color-mix(in_srgb,var(--sunset)_55%,var(--cobalt))_100%)] p-4 text-white shadow-[0_18px_40px_-24px_color-mix(in_srgb,var(--sunset)_55%,transparent)]">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Sparkles className="h-4 w-4" />
              Zero-Prompt Scan
            </div>
            <p className="mt-1 text-sm text-white/90">
              촬영 한 번으로 이름·적합도·추천 보드까지 자동 표시
            </p>
          </div>
          <Utensils className="h-8 w-8 opacity-80" />
        </div>
        <div className="mt-4 flex flex-col gap-2">
          <Button
            type="button"
            variant="secondary"
            className="bg-white text-[var(--coral-dark)] hover:bg-[var(--cream)]"
            disabled={analyzing}
            onClick={() => void analyzeSample()}
          >
            {analyzing ? t("scan.analyzing") : t("scan.sample")}
          </Button>
          <Button
            type="button"
            variant="outline"
            className="border-white/40 bg-white/10 text-white hover:bg-white/20"
            disabled={analyzing}
            onClick={() => fileRef.current?.click()}
          >
            <Camera className="h-4 w-4" />
            {t("scan.upload")}
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void analyzeUpload(f);
            }}
          />
        </div>
        {error && <p className="mt-2 text-xs text-white/90">{error}</p>}
      </section>

      {session && (
        <div className="mt-4 space-y-4">
          <div className="flex items-center justify-between gap-2 px-4">
            <div>
              <p className="text-xs text-[var(--charcoal)]/50">Dining Session</p>
              <p className="font-semibold">{session.restaurantName}</p>
              <p className="text-xs text-[var(--charcoal)]/50">
                스캔 {session.scanIds.length}장 · 메뉴 {session.items.length}개
                {session.enrichmentStage === "fast" && (
                  <span className="ml-2 animate-soft-pulse text-[var(--coral)]">보강 중…</span>
                )}
              </p>
            </div>
            <div className="flex flex-col gap-1">
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  newSession();
                  router.push(`/${locale}/session/situation`);
                }}
              >
                새 식사
              </Button>
              <Button size="sm" variant="ghost" onClick={() => endSession()}>
                세션 종료
              </Button>
            </div>
          </div>

          {needsMealContextPrompt(session) ? (
            <div className="mx-4 rounded-2xl border border-[var(--coral)]/30 bg-[var(--coral)]/8 px-3 py-3">
              <p className="text-sm font-semibold">오늘은 어떤 식사인가요?</p>
              <p className="mt-0.5 text-xs text-[var(--charcoal)]/60">
                세션 추천에만 반영 · 고정 취향은 그대로
              </p>
              <Button asChild size="sm" className="mt-2">
                <Link href={`/${locale}/session/situation`}>선택하기</Link>
              </Button>
            </div>
          ) : session.mealContext?.situationIds?.length ? (
            <div className="flex flex-wrap items-center gap-2 px-4">
              <p className="text-xs text-[var(--charcoal)]/50">오늘:</p>
              {session.mealContext.situationIds.map((id) => (
                <span
                  key={id}
                  className="rounded-full bg-black/5 px-2 py-0.5 text-xs"
                >
                  {labelForSituation(id, locale === "en" ? "en" : "ko")}
                </span>
              ))}
              <Button asChild size="sm" variant="ghost">
                <Link href={`/${locale}/session/situation`}>수정</Link>
              </Button>
            </div>
          ) : null}

          <div className="flex gap-2 overflow-x-auto px-4">
            {(["safe", "balanced", "adventure"] as const).map((m) => (
              <Button
                key={m}
                size="sm"
                variant={session.recommendMode === m ? "default" : "outline"}
                onClick={() => setMode(m)}
              >
                {t(`recommend.${m}`)}
              </Button>
            ))}
          </div>

          {board && (
            <ZeroPromptBoardView
              board={board}
              session={session}
              onFocus={(id) => focus(id)}
            />
          )}

          <div className="flex gap-2 px-4">
            <Button asChild variant="soft" className="flex-1">
              <Link href={`/${locale}/recommendations`}>{t("scan.recommend")}</Link>
            </Button>
            <Button asChild className="flex-1">
              <Link href={`/${locale}/order`}>{t("scan.orderAssist")}</Link>
            </Button>
          </div>

          {session.compareItemIds.length >= 2 && (
            <div className="px-4">
              <Button asChild variant="secondary" className="w-full">
                <Link href={`/${locale}/compare`}>
                  메뉴 비교 ({session.compareItemIds.length})
                </Link>
              </Button>
            </div>
          )}

          <section className="space-y-3 px-4">
            <h2 className="brand text-lg">{t("scan.resultTitle")}</h2>
            {session.items.map((item) => (
              <MenuCard
                key={item.id}
                item={item}
                score={scores.get(item.id)}
                locale={locale}
                inOrder={session.orderItemIds.includes(item.id)}
                inCompare={session.compareItemIds.includes(item.id)}
                focused={session.focusedMenuItemId === item.id}
                uiPrefs={uiPrefs}
                onFocus={() => focus(item.id)}
                onOrder={() => toggleOrder(item.id)}
                onCompare={() => toggleCompare(item.id)}
                onAnswer={(title, body) => setSheet({ title, body })}
              />
            ))}
          </section>

          <ContextChatStub locale={locale as "ko" | "en"} />
        </div>
      )}

      {!session && (
        <p className="px-4 pt-8 text-center text-sm text-[var(--charcoal)]/55">
          샘플 메뉴 또는 사진으로 시작하면 Dining Session이 시작됩니다.
        </p>
      )}

      {sheet && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/35 p-3">
          <div className="surface w-full max-w-[480px] animate-fade-up p-4">
            <h3 className="font-semibold">{sheet.title}</h3>
            <p className="mt-2 whitespace-pre-wrap text-sm text-[var(--charcoal)]/80">
              {sheet.body}
            </p>
            <Button className="mt-4 w-full" onClick={() => setSheet(null)}>
              닫기
            </Button>
          </div>
        </div>
      )}

      </div>
  );
}

function ContextChatStub({ locale }: { locale: "ko" | "en" }) {
  const [text, setText] = useState("");
  const [replies, setReplies] = useState<string[]>([]);
  const { session, refresh } = useDiningSession();

  const send = async () => {
    if (!session || !text.trim()) return;
    const { answerWithSessionContext } = await import("@/services/context-chat");
    const { appendSessionMessage } = await import("@/lib/storage/demo-store");
    appendSessionMessage({ role: "user", content: text.trim() });
    const result = answerWithSessionContext({
      text,
      session,
      locale,
    });
    appendSessionMessage({ role: "assistant", content: result.reply });
    setReplies((r) => [...r, result.reply]);
    setText("");
    refresh();
  };

  return (
    <section className="mx-4 mb-2 rounded-[1.2rem] border border-dashed border-black/10 bg-white/50 p-3">
      <p className="text-xs font-semibold text-[var(--charcoal)]/55">보조 채팅 (Secondary)</p>
      <p className="mt-1 text-[11px] text-[var(--charcoal)]/45">
        세션 맥락 자동 주입 · 모호한 &quot;이거/둘 중&quot;은 추정하지 않음
      </p>
      <div className="mt-2 space-y-1">
        {replies.slice(-3).map((r, i) => (
          <p key={i} className="rounded-lg bg-[var(--cream-deep)] px-2 py-1.5 text-xs">
            {r}
          </p>
        ))}
      </div>
      <div className="mt-2 flex gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="예: 많이 매워?"
          className="min-h-11 flex-1 rounded-xl border border-black/10 bg-white px-3 text-sm"
        />
        <Button type="button" onClick={() => void send()}>
          보내기
        </Button>
      </div>
    </section>
  );
}

