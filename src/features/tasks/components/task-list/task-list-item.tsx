"use client";

import { Draggable } from "@hello-pangea/dnd";
import { Text } from "@mantine/core";
import { useLocale } from "next-intl";
import { formatDeadline } from "@/features/tasks/models/operations/task-deadline";
import { type Task } from "@/features/tasks/models/task";
import styles from "./task-list.module.css";

import { useState } from "react";
import { TaskListItemActions } from "./task-list-item-actions";

export function TaskListItem({
  task,
  index,
  onDelete,
  onEdit,
  isTaskOverdue,
}: {
  task: Task;
  index: number;
  onToggleStatus: (task: Task) => void;
  onDelete: (task: Task) => void;
  onEdit: (task: Task) => void;
  isTaskOverdue: (task: Task) => boolean;
}) {
  const locale = useLocale();
  const [isViewing, setIsViewing] = useState(false);
  const isDragDisabled = isViewing;

  return (
    <Draggable
      draggableId={String(task.id)}
      index={index}
      isDragDisabled={isDragDisabled}
    >
      {(provided, snapshot) => (
        <li
          ref={provided.innerRef}
          {...provided.draggableProps}
          className={styles.taskListItemOuter}
          style={provided.draggableProps.style}
        >
          <div
            className={styles.taskListItem}
            data-dragging={snapshot.isDragging || undefined}
            data-drag-disabled={isDragDisabled || undefined}
            {...provided.dragHandleProps}
          >
            <div className={styles.taskListItemGrid}>
              <div className={styles.body}>
                <Text className={styles.title}>{task.title}</Text>
                {task.description && isViewing ? (
                  <Text className={styles.subtitle}>{task.description}</Text>
                ) : null}
                {task.deadline && isViewing ? (
                  <Text className={styles.subtitle} c="dimmed">
                    {formatDeadline(task.deadline, locale)}
                  </Text>
                ) : null}
              </div>
              <TaskListItemActions
                task={task}
                isViewing={isViewing}
                onEdit={onEdit}
                onDelete={onDelete}
                onToggleView={() => setIsViewing(!isViewing)}
                isTaskOverdue={isTaskOverdue}
              />
            </div>
          </div>
        </li>
      )}
    </Draggable>
  );
}
