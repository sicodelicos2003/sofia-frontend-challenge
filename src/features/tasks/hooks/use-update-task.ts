"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useApiClient } from "@/shared";
import { tasksKeys } from "@/features/tasks/keys";
import { type Task } from "@/features/tasks/models/task";

export function useUpdateTask() {
  const api = useApiClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (task: Task) =>
      await api.put<Task>(`${tasksKeys.apiPath}/${task.id}`, task),
    onMutate: async (task) => {
      await queryClient.cancelQueries({ queryKey: tasksKeys.queryKeys.list });
      const previous = queryClient.getQueryData<Task[]>(
        tasksKeys.queryKeys.list,
      );
      queryClient.setQueryData<Task[]>(tasksKeys.queryKeys.list, (current) =>
        current?.map((item) => (item.id === task.id ? task : item)),
      );
      return { previous };
    },
    onError: (_error, _task, context) => {
      if (context?.previous) {
        queryClient.setQueryData(tasksKeys.queryKeys.list, context?.previous);
      }
    },
    onSettled: () => {
      void queryClient.invalidateQueries({
        queryKey: tasksKeys.queryKeys.list,
      });
    },
  });
}
