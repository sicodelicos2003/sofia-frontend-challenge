"use client";

import {
  Draggable,
  type DraggableStateSnapshot,
  type DraggableStyle,
} from "@hello-pangea/dnd";
import { Text } from "@mantine/core";
import { useLocale } from "next-intl";
import { formatDeadline } from "@/features/tasks/models/operations/task-deadline";
import { TaskStatus, type Task } from "@/features/tasks/models/task";
import styles from "./task-list.module.css";

import { useState, type ReactNode } from "react";
import { TaskListItemActions } from "./task-list-item-actions";

const DROP_ANIMATION = {
  durationFactor: 0.45,
  maxDuration: 0.18,
  easing: "cubic-bezier(0.2, 0, 0, 1)",
} as const;

function dropItemStyle(
  style: DraggableStyle | undefined,
  snapshot: DraggableStateSnapshot,
): DraggableStyle | undefined {
  if (
    !style ||
    !("position" in style) ||
    !snapshot.isDropAnimating ||
    !snapshot.dropAnimation
  ) {
    return style;
  }

  const { moveTo, duration } = snapshot.dropAnimation;
  const dropDuration = Math.min(
    duration * DROP_ANIMATION.durationFactor,
    DROP_ANIMATION.maxDuration,
  );

  return {
    ...style,
    transform: `translate(${moveTo.x}px, ${moveTo.y}px)`,
    transition: `transform ${dropDuration}s ${DROP_ANIMATION.easing}`,
  };
}

export function TaskListItem({
  task,
  index,
  onDelete,
  onEdit,
  isTaskOverdue,
  isEditing = false,
  editor,
}: {
  task: Task;
  index: number;
  onToggleStatus: (task: Task) => void;
  onDelete: (task: Task) => void;
  onEdit: (task: Task) => void;
  isTaskOverdue: (task: Task) => boolean;
  isEditing?: boolean;
  editor?: ReactNode;
}) {
  const locale = useLocale();
  const [isViewing, setIsViewing] = useState(false);
  const isDragDisabled = isViewing || isEditing;
  const canEdit = task.status === TaskStatus.Pending;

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
          style={dropItemStyle(provided.draggableProps.style, snapshot)}
        >
          {isEditing && editor ? (
            editor
          ) : (
            <div
              className={styles.taskListItem}
              data-dragging={snapshot.isDragging || undefined}
              data-drag-disabled={isDragDisabled || undefined}
              {...provided.dragHandleProps}
            >
              <div className={styles.taskListItemGrid}>
                <div className={styles.body}>
                  {canEdit ? (
                    <Text className={styles.title}>{task.title}</Text>
                  ) : (
                    <Text className={styles.title}>{task.title}</Text>
                  )}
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
          )}
        </li>
      )}
    </Draggable>
  );
}
