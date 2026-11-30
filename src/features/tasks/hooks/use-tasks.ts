"use client";

import { useQuery } from "@tanstack/react-query";
import { useApiClient } from "@/shared";
import { type StoredTask, type Task } from "@/features/tasks/models/task";
import { normalizeTaskOrders } from "@/features/tasks/models/operations/task-order";
import { tasksKeys } from "../keys";

export function useTasks() {
  const api = useApiClient();

  return useQuery({
    queryKey: tasksKeys.queryKeys.list,
    queryFn: async () => {
      const stored = await api.get<StoredTask[]>(tasksKeys.apiPath);
      const { tasks, changed } = normalizeTaskOrders(stored);
      await Promise.all(
        changed.map((task) =>
          api.put<Task>(`${tasksKeys.apiPath}/${task.id}`, task),
        ),
      );
      return tasks;
    },
  });
}
