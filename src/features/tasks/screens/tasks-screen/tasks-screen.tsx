"use client";

import { useState } from "react";
import { flushSync } from "react-dom";
import { Button, Group, Modal, Text, Title } from "@mantine/core";
import { DragDropContext, type DropResult } from "@hello-pangea/dnd";
import { useTranslations } from "next-intl";
import { TASK_FORM_ID, TaskForm } from "@/features/tasks/components/task-form";
import { TaskList } from "@/features/tasks/components/task-list/task-list";
import { useCreateTask } from "@/features/tasks/hooks/use-create-task";
import { useDeleteTask } from "@/features/tasks/hooks/use-delete-task";
import { useTasks } from "@/features/tasks/hooks/use-tasks";
import { useUpdateTask } from "@/features/tasks/hooks/use-update-task";
import {
  isTaskStatus,
  TaskStatus,
  type Task,
} from "@/features/tasks/models/task";
import { isTaskOverdue } from "@/features/tasks/models/operations/task-deadline";
import {
  orderAtEnd,
  orderAtIndex,
  tasksByStatus,
} from "@/features/tasks/models/operations/task-order";
import {
  applyTaskFormValues,
  toCreateTaskBody,
  toTaskFormValues,
} from "@/features/tasks/models/task-form";
import styles from "@/features/tasks/screens/tasks-screen/tasks-screen.module.css";
import { PlusIcon } from "@phosphor-icons/react";
import { ConfirmationModal } from "@/shared";
import { tasksKeys } from "../../keys";

type TaskDialog = { mode: "create" } | { mode: "edit"; task: Task } | null;

export function TasksScreen() {
  const t = useTranslations(tasksKeys.namespace);
  const [dialog, setDialog] = useState<TaskDialog>(null);
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);
  const tasksQuery = useTasks();
  const createTask = useCreateTask();
  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();
  const tasks = tasksQuery.data ?? [];

  function handleToggleStatus(task: Task) {
    const status =
      task.status === TaskStatus.Pending
        ? TaskStatus.Completed
        : TaskStatus.Pending;
    const order = orderAtEnd(tasksByStatus(tasks, status));
    updateTask.mutate({ ...task, status, order });
  }

  function handleDragEnd(result: DropResult) {
    const { source, destination, draggableId } = result;
    if (!destination) return;
    if (
      source.droppableId === destination.droppableId &&
      source.index === destination.index
    ) {
      return;
    }
    if (!isTaskStatus(destination.droppableId)) return;

    const task = tasks.find((item) => String(item.id) === draggableId);
    if (!task) return;

    const status = destination.droppableId;
    const column = tasksByStatus(tasks, status).filter(
      (item) => item.id !== task.id,
    );
    const order = orderAtIndex(column, destination.index);
    flushSync(() => {
      updateTask.mutate({ ...task, status, order });
    });
  }

  function handleDelete(task: Task) {
    if (task.status === TaskStatus.Pending) {
      setTaskToDelete(task);
      return;
    }
    deleteTask.mutate(task.id);
  }

  function handleEdit(task: Task) {
    setDialog({ mode: "edit", task });
  }

  function confirmDelete() {
    if (!taskToDelete) return;
    deleteTask.mutate(taskToDelete.id, {
      onSuccess: () => setTaskToDelete(null),
    });
  }

  function handleCloseDialog() {
    createTask.reset();
    updateTask.reset();
    setDialog(null);
  }

  const isCreate = dialog?.mode === "create";
  const isEdit = dialog?.mode === "edit";
  const savePending = isCreate ? createTask.isPending : updateTask.isPending;
  const saveError = isCreate ? createTask.isError : updateTask.isError;

  return (
    <section className={styles.root}>
      <header className={styles.header}>
        <Title order={1}>{t("title")}</Title>
        <Text size="sm">{t("description")}</Text>
      </header>

      <Modal
        opened={dialog !== null}
        onClose={handleCloseDialog}
        title={isEdit ? t("editTitle") : t("createTitle")}
      >
        {dialog ? (
          <TaskForm
            key={isEdit ? dialog.task.id : "create"}
            id={TASK_FORM_ID}
            initialValues={isEdit ? toTaskFormValues(dialog.task) : undefined}
            onSubmit={async (values) => {
              if (dialog.mode === "create") {
                await createTask.mutateAsync({
                  ...toCreateTaskBody(values),
                  order: orderAtEnd(tasksByStatus(tasks, TaskStatus.Pending)),
                });
              } else {
                await updateTask.mutateAsync(
                  applyTaskFormValues(dialog.task, values),
                );
              }
              handleCloseDialog();
            }}
          />
        ) : null}
        {saveError ? (
          <Text c="error" size="sm" mt="sm">
            {t("saveError")}
          </Text>
        ) : null}
        <Group justify="flex-end" mt="md">
          <Button type="submit" form={TASK_FORM_ID} loading={savePending}>
            {isEdit ? t("save") : t("submit")}
          </Button>
        </Group>
      </Modal>

      <ConfirmationModal
        opened={taskToDelete !== null}
        onClose={() => setTaskToDelete(null)}
        onConfirm={confirmDelete}
        title={t("deleteConfirmTitle")}
        body={t("deleteConfirmBody")}
        confirmLabel={t("deleteConfirm")}
        cancelLabel={t("deleteCancel")}
        loading={deleteTask.isPending}
      />

      {tasksQuery.isError ? (
        <Text c="error">{t("loadError")}</Text>
      ) : (
        <DragDropContext onDragEnd={handleDragEnd}>
          <div className={styles.lists}>
            <div className={styles.listContainer}>
              <TaskList
                title={t("pendingTitle")}
                status={TaskStatus.Pending}
                tasks={tasksByStatus(tasks, TaskStatus.Pending)}
                emptyLabel={t("emptyPending")}
                onToggleStatus={handleToggleStatus}
                onDelete={handleDelete}
                onEdit={handleEdit}
                isTaskOverdue={isTaskOverdue}
                loading={tasksQuery.isPending}
              />

              <Button
                leftSection={<PlusIcon />}
                onClick={() => setDialog({ mode: "create" })}
                disabled={tasksQuery.isPending}
              >
                {t("addTask")}
              </Button>
            </div>
            <div className={styles.listContainer}>
              <TaskList
                title={t("completedTitle")}
                status={TaskStatus.Completed}
                tasks={tasksByStatus(tasks, TaskStatus.Completed)}
                emptyLabel={t("emptyCompleted")}
                onToggleStatus={handleToggleStatus}
                onDelete={handleDelete}
                onEdit={handleEdit}
                isTaskOverdue={isTaskOverdue}
                loading={tasksQuery.isPending}
              />
            </div>
            {updateTask.isError ? (
              <Text c="error">{t("saveError")}</Text>
            ) : null}
            {deleteTask.isError ? (
              <Text c="error">{t("deleteError")}</Text>
            ) : null}
          </div>
        </DragDropContext>
      )}
    </section>
  );
}
