"use client";

import { Button, Text } from "@mantine/core";
import { TASK_FORM_ID, TaskForm } from "@/features/tasks/components/task-form";
import type { TaskFormValues } from "@/features/tasks/models/task-form";
import styles from "./task-list.module.css";

type TaskCardFormProps = {
  formKey: string;
  initialValues?: TaskFormValues;
  saveLabel: string;
  cancelLabel: string;
  saving: boolean;
  error?: string;
  onSubmit: (values: TaskFormValues) => Promise<void>;
  onCancel: () => void;
};

export function TaskCardForm({
  formKey,
  initialValues,
  saveLabel,
  cancelLabel,
  saving,
  error,
  onSubmit,
  onCancel,
}: TaskCardFormProps) {
  return (
    <div
      className={`${styles.taskListItem} ${styles.taskListItemEditing}`}
      data-drag-disabled
    >
      <div className={styles.cardForm}>
        <TaskForm
          key={formKey}
          id={TASK_FORM_ID}
          initialValues={initialValues}
          onSubmit={onSubmit}
        />
        {error ? (
          <Text c="error" size="sm">
            {error}
          </Text>
        ) : null}
        <div className={styles.cardFormActions}>
          <Button variant="default" onClick={onCancel} disabled={saving}>
            {cancelLabel}
          </Button>
          <Button type="submit" form={TASK_FORM_ID} loading={saving}>
            {saveLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
