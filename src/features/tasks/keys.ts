const FEATURE_ID = "tasks" as const;

export const tasksKeys = {
  id: FEATURE_ID,
  namespace: FEATURE_ID,
  apiPath: `/${FEATURE_ID}` as const,
  queryKeys: {
    all: [FEATURE_ID] as const,
    list: [FEATURE_ID, "list"] as const,
  },
};
