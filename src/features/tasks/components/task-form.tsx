"use client";

import { Stack, Textarea, TextInput } from "@mantine/core";
import { useForm } from "@tanstack/react-form";
import { useTranslations } from "next-intl";
import { useRef } from "react";
import { DateTimeInput } from "@/shared";
import {
  isTaskFormErrorCode,
  taskFormSchema,
  validateDeadlineField,
  type TaskFormValues,
} from "@/features/tasks/models/task-form";
import { tasksKeys } from "../keys";

export const TASK_FORM_ID = "task-form";

function issueCode(error: unknown) {
  if (typeof error === "string") return error;
  if (error && typeof error === "object" && "message" in error) {
    const message = (error as { message: unknown }).message;
    if (typeof message === "string") return message;
    if (Array.isArray(message) && typeof message[0] === "string") {
      return message[0];
    }
  }
  return undefined;
}

const emptyFormValues: TaskFormValues = {
  title: "",
  description: "",
  deadline: "",
};

type TaskFormProps = {
  id: string;
  initialValues?: TaskFormValues;
  onSubmit: (values: TaskFormValues) => Promise<void>;
};

export function TaskForm({ id, initialValues, onSubmit }: TaskFormProps) {
  const t = useTranslations(tasksKeys.namespace);
  const deadlineInputRef = useRef<HTMLInputElement>(null);
  const form = useForm({
    defaultValues: initialValues ?? emptyFormValues,
    validators: {
      onSubmit: taskFormSchema,
    },
    onSubmit: async ({ value }) => {
      await onSubmit(taskFormSchema.parse(value));
    },
  });

  function messageFor(errors: unknown[]) {
    const code = errors
      .map(issueCode)
      .find((value): value is string => Boolean(value));
    if (!code || !isTaskFormErrorCode(code)) return undefined;
    return t(`errors.${code}`);
  }

  return (
    <form
      id={id}
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit();
      }}
    >
      <Stack gap="md">
        <form.Field name="title">
          {(field) => (
            <TextInput
              id={`${id}-title`}
              label={t("titleLabel")}
              value={field.state.value}
              onChange={(event) =>
                field.handleChange(event.currentTarget.value)
              }
              onBlur={field.handleBlur}
              error={messageFor(field.state.meta.errors)}
            />
          )}
        </form.Field>
        <form.Field name="description">
          {(field) => (
            <Textarea
              id={`${id}-description`}
              label={t("descriptionLabel")}
              value={field.state.value}
              onChange={(event) =>
                field.handleChange(event.currentTarget.value)
              }
              onBlur={field.handleBlur}
              error={messageFor(field.state.meta.errors)}
              minRows={3}
            />
          )}
        </form.Field>
        <form.Field
          name="deadline"
          validators={{
            onChange: ({ value }) =>
              validateDeadlineField(value, deadlineInputRef.current),
            onBlur: ({ value }) =>
              validateDeadlineField(value, deadlineInputRef.current),
            onSubmit: ({ value }) =>
              validateDeadlineField(value, deadlineInputRef.current),
          }}
        >
          {(field) => (
            <DateTimeInput
              ref={deadlineInputRef}
              id={`${id}-deadline`}
              label={t("deadlineLabel")}
              value={field.state.value}
              onChange={(value) => {
                field.handleChange(value);
                field.validate("change");
              }}
              onInput={() => {
                field.validate("change");
              }}
              onBlur={() => {
                field.handleBlur();
                field.validate("blur");
              }}
              error={messageFor(field.state.meta.errors)}
            />
          )}
        </form.Field>
      </Stack>
    </form>
  );
}
