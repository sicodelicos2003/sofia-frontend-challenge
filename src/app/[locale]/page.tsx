import { hasLocale } from "next-intl";
import { notFound } from "next/navigation";
import { redirect } from "@/intl/navigation";
import { routing } from "@/intl/routing";

export const instant = false;

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  redirect({ href: "/tasks", locale });
}
