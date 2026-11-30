"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useApiClient } from "@/shared";
import { tasksKeys } from "@/features/tasks/keys";

export function useDeleteTask() {
  const api = useApiClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => api.delete(`${tasksKeys.apiPath}/${id}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: tasksKeys.queryKeys.list,
      });
    },
  });
}
