import "@mantine/core/styles.css";
import "@/app/globals.css";

import type { Metadata } from "next";
import { ColorSchemeScript, mantineHtmlProps } from "@mantine/core";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/intl/routing";
import { Providers } from "@/app/providers";

export const instant = false;

export const metadata: Metadata = {
  title: {
    default: "Sofia Frontend Challenge",
    template: "%s · Sofia Frontend Challenge",
  },
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: LayoutProps<"/[locale]">) {
  const { locale: segmentLocale } = await params;
  if (!hasLocale(routing.locales, segmentLocale)) notFound();
  const locale = await getLocale();

  return (
    <html lang={locale} {...mantineHtmlProps}>
      <head>
        <ColorSchemeScript />
      </head>
      <body>
        <NextIntlClientProvider>
          <Providers>
            <div className="appShell">{children}</div>
          </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
