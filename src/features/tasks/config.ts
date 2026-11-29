export const TASKS_FEATURE_ID = "tasks" as const;
export const TASKS_NAMESPACE = TASKS_FEATURE_ID;
export const TASKS_API_PATH = `/${TASKS_FEATURE_ID}` as const;

export const tasksQueryKeys = {
  all: [TASKS_FEATURE_ID] as const,
  list: () => [...tasksQueryKeys.all, "list"] as const,
};
