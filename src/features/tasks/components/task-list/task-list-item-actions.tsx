import {
  EyeClosedIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
} from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { tasksKeys } from "@/features/tasks/keys";
import { useEffect, useState } from "react";
import { millisecondsUntilTaskOverdue } from "@/features/tasks/models/operations/task-deadline";
import { TaskStatus, type Task } from "@/features/tasks/models/task";
import { ActionIcon, Badge } from "@mantine/core";
import styles from "./task-list.module.css";

export type TaskListItemActionsProps = {
  task: Task;
  isViewing: boolean;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onToggleView: () => void;
  isTaskOverdue: (task: Task) => boolean;
};
export function TaskListItemActions({
  task,
  isViewing,
  onEdit,
  onDelete,
  onToggleView,
  isTaskOverdue,
}: TaskListItemActionsProps) {
  const t = useTranslations(tasksKeys.namespace);
  const [overdue, setOverdue] = useState(() => isTaskOverdue(task));

  useEffect(() => {
    const sync = () => setOverdue(isTaskOverdue(task));
    sync();

    const delay = millisecondsUntilTaskOverdue(task);
    if (delay === null) return;

    const timeoutId = window.setTimeout(sync, delay);
    return () => window.clearTimeout(timeoutId);
  }, [task, isTaskOverdue]);
  return (
    <div className={styles.actions}>
      {overdue ? (
        <Badge color="error" variant="light">
          {t("overdue")}
        </Badge>
      ) : null}
      {(task.description || task.deadline) && (
        <ActionIcon
          variant="default"
          aria-label={isViewing ? t("close") : t("view")}
          onClick={() => onToggleView()}
        >
          {isViewing ? <EyeClosedIcon /> : <EyeIcon />}
        </ActionIcon>
      )}
      {task.status === TaskStatus.Completed ? null : (
        <ActionIcon
          variant="filled"
          aria-label={t("edit")}
          onClick={() => onEdit(task)}
        >
          <PencilIcon />
        </ActionIcon>
      )}
      <ActionIcon
        variant="filled"
        color="error"
        aria-label={t("delete")}
        onClick={() => onDelete(task)}
      >
        <TrashIcon />
      </ActionIcon>
    </div>
  );
}
