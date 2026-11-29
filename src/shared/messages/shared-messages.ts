import { SHARED_NAMESPACE } from "@/shared/config";

export const sharedMessages = {
  namespace: SHARED_NAMESPACE,
  load: (locale: string) => {
    try {
      return import(`@/shared/messages/${locale}.json`);
    } catch {
      return import("@/shared/messages/es.json");
    }
  },
} as const;
