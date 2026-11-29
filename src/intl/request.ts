import "@/intl/global";
import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { notFound } from "next/navigation";
import { locale as getRootLocale } from "next/root-params";
import { tasksMessages } from "@/features/tasks";
import { sharedMessages } from "@/shared";
import { routing } from "@/intl/routing";

const catalogs = [sharedMessages, tasksMessages];

export default getRequestConfig(async ({ locale: localeOverride }) => {
  let locale = localeOverride;

  if (!locale) {
    const paramValue = await getRootLocale();
    if (paramValue && hasLocale(routing.locales, paramValue)) {
      locale = paramValue;
    } else if (!paramValue) {
      locale = routing.defaultLocale;
    } else {
      notFound();
    }
  }

  const messages = Object.fromEntries(
    await Promise.all(
      catalogs.map(async ({ namespace, load }) => [
        namespace,
        (await load(locale)).default,
      ]),
    ),
  );

  return {
    locale,
    messages,
  };
});
