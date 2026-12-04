import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { BottomTabs } from "@/components/layout/bottom-tabs";
import { MockBanner } from "@/components/layout/mock-banner";
import { PwaRegister } from "@/components/layout/pwa-register";
import { routing } from "@/i18n/routing";
import { isMockAi } from "@/lib/env";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!routing.locales.includes(locale as "ko" | "en")) notFound();
  setRequestLocale(locale);
  const messages = await getMessages();
  const mock = isMockAi();

  return (
    <NextIntlClientProvider messages={messages}>
      <div className="app-shell">
        <PwaRegister />
        <MockBanner show={mock} />
        <main className="flex-1">{children}</main>
        <BottomTabs locale={locale} />
      </div>
    </NextIntlClientProvider>
  );
}
