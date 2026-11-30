import { z } from "zod";

export const TaskStatus = {
  Pending: "pending",
  Completed: "completed",
} as const;
export const taskStatuses = [TaskStatus.Pending, TaskStatus.Completed] as const;
export type TaskStatus = (typeof TaskStatus)[keyof typeof TaskStatus];

export const taskSchema = z.object({
  id: z.number().int().positive(),
  title: z.string(),
  description: z.string().optional(),
  deadline: z.string().optional(),
  status: z.enum(taskStatuses),
  order: z.number(),
});

export type Task = z.infer<typeof taskSchema>;

export type StoredTask = Omit<Task, "order"> & { order?: unknown };

export function isTaskStatus(value: string): value is TaskStatus {
  return taskStatuses.some((status) => status === value);
}
