import { tasksKeys } from "@/features/tasks/keys";

export const tasksMessages = {
  namespace: tasksKeys.namespace,
  load: (locale: string) => {
    try {
      return import(`@/features/tasks/messages/${locale}.json`);
    } catch {
      return import("@/features/tasks/messages/es.json");
    }
  },
} as const;
