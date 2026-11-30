import { describe, expect, it } from "vitest";
import {
  TaskStatus,
  type StoredTask,
  type Task,
} from "@/features/tasks/models/task";
import {
  normalizeTaskOrders,
  orderAtEnd,
  orderAtIndex,
  patchTask,
  tasksByStatus,
} from "../task-order";

function task(partial: Partial<Task> & Pick<Task, "id">): Task {
  return {
    title: `Task ${partial.id}`,
    status: TaskStatus.Pending,
    order: 0,
    ...partial,
  };
}

describe("tasksByStatus", () => {
  it("when tasks mix statuses, should return only the matching status sorted by order", () => {
    const tasks = [
      task({ id: 1, status: TaskStatus.Pending, order: 2 }),
      task({ id: 2, status: TaskStatus.Completed, order: 0 }),
      task({ id: 3, status: TaskStatus.Pending, order: 0 }),
      task({ id: 4, status: TaskStatus.Pending, order: 1 }),
    ];

    expect(tasksByStatus(tasks, TaskStatus.Pending)).toEqual([
      task({ id: 3, status: TaskStatus.Pending, order: 0 }),
      task({ id: 4, status: TaskStatus.Pending, order: 1 }),
      task({ id: 1, status: TaskStatus.Pending, order: 2 }),
    ]);
    expect(tasksByStatus(tasks, TaskStatus.Completed)).toEqual([
      task({ id: 2, status: TaskStatus.Completed, order: 0 }),
    ]);
  });
});

describe("patchTask", () => {
  it("when the task exists, should replace it and leave the others unchanged", () => {
    const current = [
      task({ id: 1, title: "A", order: 0 }),
      task({ id: 2, title: "B", order: 1 }),
    ];
    const next = task({
      id: 1,
      title: "A",
      status: TaskStatus.Completed,
      order: 3,
    });

    expect(patchTask(current, next)).toEqual([next, current[1]]);
  });
});

describe("orderAtEnd", () => {
  it("when the column is empty, should return 0", () => {
    expect(orderAtEnd([])).toBe(0);
  });

  it("when the column has tasks, should return one more than the highest order", () => {
    expect(
      orderAtEnd([
        task({ id: 1, order: 0 }),
        task({ id: 2, order: 4 }),
        task({ id: 3, order: 1 }),
      ]),
    ).toBe(5);
  });
});

describe("orderAtIndex", () => {
  it("when the column is empty, should return 0", () => {
    expect(orderAtIndex([], 0)).toBe(0);
  });

  it("when inserting at the start, should return one less than the first order", () => {
    expect(
      orderAtIndex([task({ id: 1, order: 2 }), task({ id: 2, order: 4 })], 0),
    ).toBe(1);
  });

  it("when inserting at the end, should return one more than the last order", () => {
    expect(
      orderAtIndex([task({ id: 1, order: 2 }), task({ id: 2, order: 4 })], 2),
    ).toBe(5);
  });

  it("when inserting between two tasks, should return the midpoint of their orders", () => {
    expect(
      orderAtIndex([task({ id: 1, order: 2 }), task({ id: 2, order: 4 })], 1),
    ).toBe(3);
  });
});

describe("normalizeTaskOrders", () => {
  it("when every order is a finite number, should keep tasks unchanged", () => {
    const stored: StoredTask[] = [
      { id: 1, title: "A", status: TaskStatus.Pending, order: 0 },
      { id: 2, title: "B", status: TaskStatus.Completed, order: 4 },
    ];

    expect(normalizeTaskOrders(stored)).toEqual({
      tasks: stored,
      changed: [],
    });
  });

  it("when an order is missing, a string, or not finite, should assign the per-status index and list those tasks as changed", () => {
    const stored: StoredTask[] = [
      { id: 1, title: "A", status: TaskStatus.Pending },
      { id: 2, title: "B", status: TaskStatus.Pending, order: 5 },
      { id: 3, title: "C", status: TaskStatus.Completed, order: "nope" },
      { id: 4, title: "D", status: TaskStatus.Completed, order: Number.NaN },
    ];

    const expectedChanged = [
      { id: 1, title: "A", status: TaskStatus.Pending, order: 0 },
      { id: 3, title: "C", status: TaskStatus.Completed, order: 0 },
      { id: 4, title: "D", status: TaskStatus.Completed, order: 1 },
    ];

    expect(normalizeTaskOrders(stored)).toEqual({
      tasks: [
        { id: 1, title: "A", status: TaskStatus.Pending, order: 0 },
        { id: 2, title: "B", status: TaskStatus.Pending, order: 5 },
        { id: 3, title: "C", status: TaskStatus.Completed, order: 0 },
        { id: 4, title: "D", status: TaskStatus.Completed, order: 1 },
      ],
      changed: expectedChanged,
    });
  });
});
