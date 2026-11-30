import { describe, expect, it } from "vitest";
import {
  taskFormSchema,
  validateDeadlineField,
  type TaskFormValues,
} from "../task-form";

const validValues: TaskFormValues = {
  title: "Write tests",
  description: "Cover the form mappers",
  deadline: "2024-06-15T09:05",
};

function issueCodes(values: Partial<TaskFormValues>) {
  const result = taskFormSchema.safeParse({
    title: validValues.title,
    description: validValues.description,
    deadline: validValues.deadline,
    ...values,
  });
  if (result.success) return [];
  return result.error.issues.map((issue) => issue.message);
}

// TODO(romagnoli.nicolas): Add tests for other models and others methods in this file
describe("taskFormSchema", () => {
  it("when values are valid, should trim strings and succeed", () => {
    const result = taskFormSchema.safeParse({
      title: "  Write tests  ",
      description: "  Cover the form mappers  ",
      deadline: "  2024-06-15T09:05  ",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toEqual(validValues);
    }
  });

  it("when the title is empty or only whitespace, should fail with title_required", () => {
    expect(issueCodes({ title: "" })).toEqual(["title_required"]);
    expect(issueCodes({ title: "   " })).toEqual(["title_required"]);
  });

  it("when the title is longer than 80 characters, should fail with title_too_long", () => {
    expect(issueCodes({ title: "a".repeat(81) })).toEqual(["title_too_long"]);
  });

  it("when the description is longer than 500 characters, should fail with description_too_long", () => {
    expect(issueCodes({ description: "a".repeat(501) })).toEqual([
      "description_too_long",
    ]);
  });

  it("when the deadline is not a valid datetime-local, should fail with deadline_invalid", () => {
    expect(issueCodes({ deadline: "2024-06-15" })).toEqual([
      "deadline_invalid",
    ]);
  });
});

describe("validateDeadlineField", () => {
  it("when the browser reports bad input, should return deadline_invalid", () => {
    const input = { validity: { badInput: true } } as HTMLInputElement;
    expect(validateDeadlineField("2024-06-15T09:05", input)).toBe(
      "deadline_invalid",
    );
  });

  it("when the value is a valid datetime-local, should not return an error", () => {
    expect(validateDeadlineField("2024-06-15T09:05")).toBeUndefined();
    expect(validateDeadlineField("")).toBeUndefined();
  });

  it("when the value is not a valid datetime-local, should return deadline_invalid", () => {
    expect(validateDeadlineField("2024-06-15")).toBe("deadline_invalid");
  });
});
