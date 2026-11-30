"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useApiClient } from "@/shared";
import { tasksKeys } from "@/features/tasks/keys";
import { type Task } from "@/features/tasks/models/task";

export function useCreateTask() {
  const api = useApiClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (body: Omit<Task, "id">) =>
      await api.post<Task>(tasksKeys.apiPath, body),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: tasksKeys.queryKeys.list,
      });
    },
  });
}
