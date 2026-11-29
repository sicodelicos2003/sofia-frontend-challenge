import type { TasksMessages as tasks } from "@/features/tasks";
import type { SharedMessages as shared } from "@/shared";
import type { routing } from "@/intl/routing";

declare module "next-intl" {
  interface AppConfig {
    Locale: (typeof routing.locales)[number];
    Messages: {
      shared: typeof shared;
      tasks: typeof tasks;
    };
  }
}
