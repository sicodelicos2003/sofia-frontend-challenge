import { TASKS_NAMESPACE } from "@/features/tasks/config";

export const tasksMessages = {
  namespace: TASKS_NAMESPACE,
  load: (locale: string) => {
    try {
      return import(`@/features/tasks/messages/${locale}.json`);
    } catch {
      return import("@/features/tasks/messages/es.json");
    }
  },
} as const;
