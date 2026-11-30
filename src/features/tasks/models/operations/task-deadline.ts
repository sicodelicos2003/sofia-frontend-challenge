import { TaskStatus, type Task } from "@/features/tasks/models/task";

const DEADLINE_INPUT_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;
const DEADLINE_PARSE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/;

export function isValidDeadlineInput(value: string): boolean {
  const trimmed = value.trim();
  if (trimmed === "") return true;
  if (!DEADLINE_INPUT_PATTERN.test(trimmed)) return false;

  const [datePart, timePart] = trimmed.split("T");
  const [year, month, day] = datePart.split("-").map(Number);
  const [hours, minutes] = timePart.split(":").map(Number);

  if (
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31 ||
    hours > 23 ||
    minutes > 59
  ) {
    return false;
  }

  const date = new Date(year, month - 1, day, hours, minutes);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day &&
    date.getHours() === hours &&
    date.getMinutes() === minutes
  );
}

export function toDateTimeLocalValue(deadline: string): string {
  const trimmed = deadline.trim();
  if (!trimmed) return "";

  if (DEADLINE_INPUT_PATTERN.test(trimmed) && isValidDeadlineInput(trimmed)) {
    return trimmed;
  }

  const parsed = Date.parse(trimmed);
  if (Number.isNaN(parsed)) {
    return trimmed;
  }

  const date = new Date(parsed);
  const pad = (part: number) => String(part).padStart(2, "0");

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function parseDeadline(value: string): Date | null {
  const match = DEADLINE_PARSE_PATTERN.exec(value);
  const date = match
    ? new Date(
        Number(match[1]),
        Number(match[2]) - 1,
        Number(match[3]),
        Number(match[4]),
        Number(match[5]),
      )
    : new Date(value);

  if (Number.isNaN(date.getTime())) return null;

  return date;
}

export function formatDeadline(value: string, locale: string) {
  const date = parseDeadline(value);
  if (!date) return value;

  return new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function isTaskOverdue(task: Task, now = new Date()): boolean {
  if (task.status !== TaskStatus.Pending) return false;

  const deadline = task.deadline?.trim();
  if (!deadline) return false;

  const date = parseDeadline(deadline);
  if (!date) return false;

  return date.getTime() < now.getTime();
}

/** Milliseconds until the deadline elapses, or null when no future overdue boundary applies. */
export function millisecondsUntilTaskOverdue(
  task: Task,
  now = new Date(),
): number | null {
  if (task.status !== TaskStatus.Pending) return null;

  const deadline = task.deadline?.trim();
  if (!deadline) return null;

  const date = parseDeadline(deadline);
  if (!date) return null;

  const untilDeadline = date.getTime() - now.getTime();
  if (untilDeadline < 0) return null;

  // Fire on the first instant after the deadline (isTaskOverdue uses strict <).
  return untilDeadline + 1;
}
