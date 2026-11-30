import { z } from "zod";
import {
  isValidDeadlineInput,
  toDateTimeLocalValue,
} from "./operations/task-deadline";
import { TaskStatus, type Task } from "./task";

export const taskFormErrorCodes = [
  "title_required",
  "title_too_long",
  "description_too_long",
  "deadline_invalid",
] as const;

export type TaskFormErrorCode = (typeof taskFormErrorCodes)[number];

export function isDeadlineInputBadInput(
  input: HTMLInputElement | null | undefined,
): boolean {
  return input?.validity.badInput === true;
}

export function validateDeadlineField(
  value: string,
  input?: HTMLInputElement | null,
): TaskFormErrorCode | undefined {
  if (isDeadlineInputBadInput(input)) return "deadline_invalid";
  if (isValidDeadlineInput(value)) return undefined;
  return "deadline_invalid";
}

const deadlineSchema = z.string().trim().refine(isValidDeadlineInput, {
  error: "deadline_invalid",
});

export const taskFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, { error: "title_required" })
    .max(80, { error: "title_too_long" }),
  description: z.string().trim().max(500, { error: "description_too_long" }),
  deadline: deadlineSchema,
});

export type TaskFormValues = z.infer<typeof taskFormSchema>;

export function toTaskFormValues(task: Task): TaskFormValues {
  return {
    title: task.title,
    description: task.description ?? "",
    deadline: task.deadline ? toDateTimeLocalValue(task.deadline) : "",
  };
}

export function applyTaskFormValues(task: Task, values: TaskFormValues): Task {
  const parsed = taskFormSchema.parse(values);
  const next: Task = {
    id: task.id,
    title: parsed.title,
    status: task.status,
    order: task.order,
  };
  if (parsed.description) {
    next.description = parsed.description;
  }
  if (parsed.deadline) {
    next.deadline = parsed.deadline;
  }
  return next;
}

export function toCreateTaskBody(
  values: TaskFormValues,
): Omit<Task, "id" | "order"> {
  const description = values.description;
  const deadline = values.deadline;

  return {
    title: values.title,
    status: TaskStatus.Pending,
    ...(description ? { description } : {}),
    ...(deadline ? { deadline } : {}),
  };
}

export function isTaskFormErrorCode(value: string): value is TaskFormErrorCode {
  return taskFormErrorCodes.some((code) => code === value);
}
