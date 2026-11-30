import { sharedKeys } from "@/shared/keys";

export const sharedMessages = {
  namespace: sharedKeys.namespace,
  load: (locale: string) => {
    try {
      return import(`@/shared/messages/${locale}.json`);
    } catch {
      return import("@/shared/messages/es.json");
    }
  },
} as const;
