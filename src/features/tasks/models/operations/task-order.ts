import { type StoredTask, type Task, type TaskStatus } from "../task";

export function tasksByStatus(tasks: Task[], status: TaskStatus): Task[] {
  return tasks
    .filter((task) => task.status === status)
    .sort((a, b) => a.order - b.order);
}

export function patchTask(tasks: Task[], task: Task): Task[] {
  return tasks.map((item) => (item.id === task.id ? task : item));
}

export function orderAtEnd(column: Task[]): number {
  if (column.length === 0) return 0;
  return Math.max(...column.map((task) => task.order)) + 1;
}

export function orderAtIndex(column: Task[], index: number): number {
  const previous = column[index - 1];
  const next = column[index];
  if (!previous && !next) return 0;
  if (!previous) return next.order - 1;
  if (!next) return previous.order + 1;
  return (previous.order + next.order) / 2;
}

export function normalizeTaskOrders(tasks: StoredTask[]): {
  tasks: Task[];
  changed: Task[];
} {
  const positions: Record<TaskStatus, number> = { pending: 0, completed: 0 };
  const changed: Task[] = [];

  const normalized = tasks.map((task) => {
    const index = positions[task.status];
    positions[task.status] += 1;

    if (typeof task.order === "number" && Number.isFinite(task.order)) {
      return { ...task, order: task.order };
    }

    const next: Task = { ...task, order: index };
    changed.push(next);
    return next;
  });

  return { tasks: normalized, changed };
}
