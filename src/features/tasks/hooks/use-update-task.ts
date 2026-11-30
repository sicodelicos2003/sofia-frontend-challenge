"use client";

import { useRef } from "react";
import { flushSync } from "react-dom";
import {
  defaultScheduler,
  notifyManager,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { useApiClient } from "@/shared";
import { tasksKeys } from "@/features/tasks/keys";
import { patchTask } from "@/features/tasks/models/operations/task-order";
import { type Task } from "@/features/tasks/models/task";

export function useUpdateTask() {
  const api = useApiClient();
  const queryClient = useQueryClient();
  const previousList = useRef<Task[] | null | undefined>(undefined);

  function applyOptimistic(task: Task) {
    if (previousList.current !== undefined) return;

    previousList.current =
      queryClient.getQueryData<Task[]>(tasksKeys.queryKeys.list) ?? null;

    notifyManager.setScheduler((callback) => callback());
    try {
      flushSync(() => {
        queryClient.setQueryData<Task[]>(tasksKeys.queryKeys.list, (current) =>
          current ? patchTask(current, task) : current,
        );
      });
    } finally {
      notifyManager.setScheduler(defaultScheduler);
    }
  }

  const mutation = useMutation({
    mutationFn: async (task: Task) =>
      await api.put<Task>(`${tasksKeys.apiPath}/${task.id}`, task),
    onMutate: (task) => {
      void queryClient.cancelQueries({ queryKey: tasksKeys.queryKeys.list });
      applyOptimistic(task);
      const previous = previousList.current;
      previousList.current = undefined;
      return { previous: previous ?? undefined };
    },
    onError: (_error, _task, context) => {
      if (context?.previous) {
        queryClient.setQueryData(tasksKeys.queryKeys.list, context.previous);
      }
    },
  });

  return {
    ...mutation,
    mutate: (task: Task, options?: Parameters<typeof mutation.mutate>[1]) => {
      applyOptimistic(task);
      mutation.mutate(task, options);
    },
    mutateAsync: (
      task: Task,
      options?: Parameters<typeof mutation.mutateAsync>[1],
    ) => {
      applyOptimistic(task);
      return mutation.mutateAsync(task, options);
    },
  };
}
