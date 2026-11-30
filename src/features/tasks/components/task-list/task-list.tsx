"use client";

import { Droppable } from "@hello-pangea/dnd";
import { Skeleton, Text, Title } from "@mantine/core";
import type { ReactNode } from "react";
import type { Task, TaskStatus } from "@/features/tasks/models/task";
import styles from "@/features/tasks/components/task-list/task-list.module.css";
import { TaskListItem } from "./task-list-item";

type TaskListProps = {
  title: string;
  status: TaskStatus;
  tasks: Task[];
  loading: boolean;
  emptyLabel: string;
  onToggleStatus: (task: Task) => void;
  onDelete: (task: Task) => void;
  onEdit: (task: Task) => void;
  isTaskOverdue: (task: Task) => boolean;
  editingTaskId?: number;
  renderTaskEditor?: (task: Task) => ReactNode;
};

export function TaskList({
  loading,
  title,
  status,
  tasks,
  emptyLabel,
  onToggleStatus,
  onDelete,
  onEdit,
  isTaskOverdue,
  editingTaskId,
  renderTaskEditor,
}: TaskListProps) {
  return (
    <section className={styles.section}>
      <Title order={2}>{title}</Title>

      <Droppable droppableId={status}>
        {(provided, snapshot) => (
          <ul
            ref={provided.innerRef}
            className={styles.list}
            data-dragging-over={snapshot.isDraggingOver || undefined}
            {...provided.droppableProps}
          >
            {loading ? (
              <Skeleton height={100} />
            ) : tasks.length === 0 && !snapshot.isDraggingOver ? (
              <li className={styles.empty}>
                <Text c="dimmed">{emptyLabel}</Text>
              </li>
            ) : tasks.length > 0 ? (
              tasks.map((task, index) => {
                const isEditing = editingTaskId === task.id;
                return (
                  <TaskListItem
                    key={task.id}
                    task={task}
                    index={index}
                    onToggleStatus={onToggleStatus}
                    onDelete={onDelete}
                    onEdit={onEdit}
                    isTaskOverdue={isTaskOverdue}
                    isEditing={isEditing}
                    editor={isEditing ? renderTaskEditor?.(task) : undefined}
                  />
                );
              })
            ) : null}
            {provided.placeholder}
          </ul>
        )}
      </Droppable>
    </section>
  );
}
