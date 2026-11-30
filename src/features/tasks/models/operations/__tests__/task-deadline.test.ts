import { afterEach, describe, expect, it, vi } from "vitest";
import { TaskStatus, type Task } from "@/features/tasks/models/task";
import {
  formatDeadline,
  isTaskOverdue,
  isValidDeadlineInput,
  millisecondsUntilTaskOverdue,
  toDateTimeLocalValue,
} from "@/features/tasks/models/operations/task-deadline";

function task(partial: Partial<Task> & Pick<Task, "id" | "title">): Task {
  return {
    status: TaskStatus.Pending,
    order: 0,
    ...partial,
  };
}

function formatWithIntl(date: Date, locale: string) {
  return new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

describe("isValidDeadlineInput", () => {
  it("when the value is empty or only whitespace, should return true", () => {
    expect(isValidDeadlineInput("")).toBe(true);
    expect(isValidDeadlineInput("   ")).toBe(true);
  });

  it("when the value is a real datetime-local, should return true", () => {
    expect(isValidDeadlineInput("2024-06-15T09:05")).toBe(true);
    expect(isValidDeadlineInput(" 2024-02-29T23:59 ")).toBe(true);
  });

  it("when the value does not match datetime-local, should return false", () => {
    expect(isValidDeadlineInput("15/06/2024")).toBe(false);
    expect(isValidDeadlineInput("2024-06-15")).toBe(false);
    expect(isValidDeadlineInput("2024-06-15T09:05:00")).toBe(false);
    expect(isValidDeadlineInput("2024-06-15T09:05:00.000Z")).toBe(false);
  });

  it("when a component is out of range, should return false", () => {
    expect(isValidDeadlineInput("2024-00-15T09:05")).toBe(false);
    expect(isValidDeadlineInput("2024-13-15T09:05")).toBe(false);
    expect(isValidDeadlineInput("2024-06-00T09:05")).toBe(false);
    expect(isValidDeadlineInput("2024-06-32T09:05")).toBe(false);
    expect(isValidDeadlineInput("2024-06-15T24:00")).toBe(false);
    expect(isValidDeadlineInput("2024-06-15T09:60")).toBe(false);
  });

  it("when the calendar date does not exist, should return false", () => {
    expect(isValidDeadlineInput("2024-02-30T10:00")).toBe(false);
    expect(isValidDeadlineInput("2023-02-29T10:00")).toBe(false);
    expect(isValidDeadlineInput("2024-04-31T10:00")).toBe(false);
  });
});

describe("toDateTimeLocalValue", () => {
  it("when the deadline is empty or only whitespace, should return an empty string", () => {
    expect(toDateTimeLocalValue("")).toBe("");
    expect(toDateTimeLocalValue("   ")).toBe("");
  });

  it("when the deadline is already a valid datetime-local, should return it trimmed", () => {
    expect(toDateTimeLocalValue("2024-06-15T09:05")).toBe("2024-06-15T09:05");
    expect(toDateTimeLocalValue(" 2024-06-15T09:05 ")).toBe("2024-06-15T09:05");
  });

  it("when the deadline is a parseable instant, should format it as datetime-local in local time", () => {
    const iso = "2024-06-15T14:30:00.000Z";
    const date = new Date(iso);
    const pad = (part: number) => String(part).padStart(2, "0");
    const expected = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;

    expect(toDateTimeLocalValue(iso)).toBe(expected);
  });

  it("when the deadline cannot be parsed, should return the trimmed original", () => {
    expect(toDateTimeLocalValue("next friday")).toBe("next friday");
    expect(toDateTimeLocalValue("  not-a-date  ")).toBe("not-a-date");
  });
});

describe("formatDeadline", () => {
  it("when the value is datetime-local, should format local wall time and not UTC", () => {
    const local = new Date(2024, 5, 15, 9, 5);
    const asUtc = new Date(Date.UTC(2024, 5, 15, 9, 5));

    expect(formatDeadline("2024-06-15T09:05", "es")).toBe(
      formatWithIntl(local, "es"),
    );
    if (local.getTime() !== asUtc.getTime()) {
      expect(formatDeadline("2024-06-15T09:05", "es")).not.toBe(
        formatWithIntl(asUtc, "es"),
      );
    }
  });

  it("when the value is not a date, should return the original string", () => {
    expect(formatDeadline("not-a-date", "es")).toBe("not-a-date");
  });

  it("when the value is an ISO instant with Z, should format that instant", () => {
    const iso = "2024-06-15T14:30:00.000Z";
    expect(formatDeadline(iso, "es")).toBe(formatWithIntl(new Date(iso), "es"));
  });
});

describe("isTaskOverdue", () => {
  const now = new Date(2024, 5, 20, 12, 0);

  afterEach(() => {
    vi.useRealTimers();
  });

  it("when the task is pending and the deadline is in the past, should return true", () => {
    expect(
      isTaskOverdue(
        task({ id: 1, title: "Late", deadline: "2024-06-15T09:05" }),
        now,
      ),
    ).toBe(true);
  });

  it("when the deadline is in the future or equal to now, should return false", () => {
    expect(
      isTaskOverdue(
        task({ id: 1, title: "Later", deadline: "2024-06-25T09:05" }),
        now,
      ),
    ).toBe(false);
    expect(
      isTaskOverdue(
        task({ id: 2, title: "Now", deadline: "2024-06-20T12:00" }),
        now,
      ),
    ).toBe(false);
  });

  it("when the task is completed with a past deadline, should return false", () => {
    expect(
      isTaskOverdue(
        task({
          id: 1,
          title: "Done",
          status: TaskStatus.Completed,
          deadline: "2024-06-15T09:05",
        }),
        now,
      ),
    ).toBe(false);
  });

  it("when there is no deadline or it cannot be parsed, should return false", () => {
    expect(isTaskOverdue(task({ id: 1, title: "None" }), now)).toBe(false);
    expect(
      isTaskOverdue(task({ id: 2, title: "Bad", deadline: "not-a-date" }), now),
    ).toBe(false);
  });
});

describe("millisecondsUntilTaskOverdue", () => {
  const now = new Date(2024, 5, 20, 12, 0);

  it("when the deadline is in the future, should return the remaining milliseconds", () => {
    expect(
      millisecondsUntilTaskOverdue(
        task({ id: 1, title: "Later", deadline: "2024-06-20T12:05" }),
        now,
      ),
    ).toBe(5 * 60 * 1000 + 1);
  });

  it("when the deadline is now, should schedule the next millisecond", () => {
    expect(
      millisecondsUntilTaskOverdue(
        task({ id: 1, title: "Now", deadline: "2024-06-20T12:00" }),
        now,
      ),
    ).toBe(1);
  });

  it("when the deadline has passed, should return null", () => {
    expect(
      millisecondsUntilTaskOverdue(
        task({ id: 1, title: "Late", deadline: "2024-06-15T09:05" }),
        now,
      ),
    ).toBeNull();
  });

  it("when the task is completed or has no valid deadline, should return null", () => {
    expect(
      millisecondsUntilTaskOverdue(
        task({
          id: 1,
          title: "Done",
          status: TaskStatus.Completed,
          deadline: "2024-06-25T09:05",
        }),
        now,
      ),
    ).toBeNull();
    expect(
      millisecondsUntilTaskOverdue(task({ id: 2, title: "None" }), now),
    ).toBeNull();
  });
});
