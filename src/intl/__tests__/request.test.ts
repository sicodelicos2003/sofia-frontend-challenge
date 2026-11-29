import { beforeEach, describe, expect, it, vi } from "vitest";
import { notFound } from "next/navigation";
import { locale as getRootLocale } from "next/root-params";
import { tasksMessages } from "@/features/tasks";
import { sharedMessages } from "@/shared";
import { routing } from "@/intl/routing";
import getRequestConfig from "../request";

vi.mock("next/navigation", () => ({
  notFound: vi.fn(() => {
    throw new Error("NEXT_NOT_FOUND");
  }),
}));

vi.mock("next/root-params", () => ({
  locale: vi.fn(),
}));

vi.mock("next-intl/server", () => ({
  getRequestConfig: (fn: unknown) => fn,
}));

vi.mock("@/features/tasks", () => ({
  tasksMessages: {
    namespace: "tasks",
    load: vi.fn(),
  },
}));

vi.mock("@/shared", () => ({
  sharedMessages: {
    namespace: "shared",
    load: vi.fn(),
  },
}));

const requestConfig = getRequestConfig as unknown as (context: {
  locale?: string;
}) => Promise<{ locale: string; messages: Record<string, unknown> }>;

function stubCatalogs() {
  vi.mocked(sharedMessages.load).mockResolvedValue({
    default: { cancel: "Cancelar" },
  } as Awaited<ReturnType<typeof sharedMessages.load>>);
  vi.mocked(tasksMessages.load).mockResolvedValue({
    default: { title: "Tareas" },
  } as Awaited<ReturnType<typeof tasksMessages.load>>);
}

describe("request config", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    stubCatalogs();
  });

  it("when an override locale is provided, should use it without reading the root param", async () => {
    await expect(requestConfig({ locale: "es" })).resolves.toMatchObject({
      locale: "es",
      messages: {
        shared: { cancel: "Cancelar" },
        tasks: { title: "Tareas" },
      },
    });
    expect(getRootLocale).not.toHaveBeenCalled();
  });

  it("when there is no override and the root param is a known locale, should use that locale", async () => {
    vi.mocked(getRootLocale).mockResolvedValue("es");

    await expect(requestConfig({})).resolves.toMatchObject({ locale: "es" });
    expect(notFound).not.toHaveBeenCalled();
  });

  it("when there is no override and no root param, should use the default locale", async () => {
    vi.mocked(getRootLocale).mockResolvedValue(
      undefined as unknown as Awaited<ReturnType<typeof getRootLocale>>,
    );

    await expect(requestConfig({})).resolves.toMatchObject({
      locale: routing.defaultLocale,
    });
    expect(notFound).not.toHaveBeenCalled();
  });

  it("when the root param is not a supported locale, should call notFound", async () => {
    vi.mocked(getRootLocale).mockResolvedValue("en");

    await expect(requestConfig({})).rejects.toThrow("NEXT_NOT_FOUND");
    expect(notFound).toHaveBeenCalledOnce();
  });

  it("when catalogs load, should return messages keyed by namespace", async () => {
    await requestConfig({ locale: "es" });

    expect(sharedMessages.load).toHaveBeenCalledWith("es");
    expect(tasksMessages.load).toHaveBeenCalledWith("es");
  });
});
