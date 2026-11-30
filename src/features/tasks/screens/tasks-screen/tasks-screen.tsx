"use client";

import { useState } from "react";
import { flushSync } from "react-dom";
import { Button, Text, Title } from "@mantine/core";
import { DragDropContext, type DropResult } from "@hello-pangea/dnd";
import { useTranslations } from "next-intl";
import { TaskCardForm } from "@/features/tasks/components/task-list/task-card-form";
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
  type TaskFormValues,
} from "@/features/tasks/models/task-form";
import styles from "@/features/tasks/screens/tasks-screen/tasks-screen.module.css";
import { PlusIcon } from "@phosphor-icons/react";
import { ConfirmationModal } from "@/shared";
import { tasksKeys } from "../../keys";

type TaskEditor = { mode: "create" } | { mode: "edit"; taskId: number } | null;

export function TasksScreen() {
  const t = useTranslations(tasksKeys.namespace);
  const [editor, setEditor] = useState<TaskEditor>(null);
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
    if (task.status !== TaskStatus.Pending) return;
    createTask.reset();
    setEditor({ mode: "edit", taskId: task.id });
  }

  function handleCreate() {
    updateTask.reset();
    setEditor({ mode: "create" });
  }

  function confirmDelete() {
    if (!taskToDelete) return;
    deleteTask.mutate(taskToDelete.id, {
      onSuccess: () => setTaskToDelete(null),
    });
  }

  function closeEditor() {
    createTask.reset();
    updateTask.reset();
    setEditor(null);
  }

  async function handleCreateSubmit(values: TaskFormValues) {
    await createTask.mutateAsync({
      ...toCreateTaskBody(values),
      order: orderAtEnd(tasksByStatus(tasks, TaskStatus.Pending)),
    });
    closeEditor();
  }

  function handleUpdateSubmit(task: Task) {
    return async (values: TaskFormValues) => {
      await updateTask.mutateAsync(applyTaskFormValues(task, values));
      closeEditor();
    };
  }

  function renderTaskEditor(task: Task | null) {
    const formKey = !task ? "create" : String(task.id);
    const initialValues = !task ? undefined : toTaskFormValues(task);
    const isPending = !task ? createTask.isPending : updateTask.isPending;
    const isError = !task ? createTask.isError : updateTask.isError;
    const onSubmit = !task ? handleCreateSubmit : handleUpdateSubmit(task);
    return (
      <TaskCardForm
        formKey={formKey}
        initialValues={initialValues}
        saveLabel={t("save")}
        cancelLabel={t("cancel")}
        saving={isPending}
        error={isError ? t("saveError") : undefined}
        onSubmit={onSubmit}
        onCancel={closeEditor}
      />
    );
  }

  function renderDragAndDropTasks() {
    return (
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
              editingTaskId={
                editor?.mode === "edit" ? editor.taskId : undefined
              }
              renderTaskEditor={renderTaskEditor}
            />

            {editor?.mode === "create" ? (
              renderTaskEditor(null)
            ) : (
              <Button
                leftSection={<PlusIcon />}
                onClick={handleCreate}
                disabled={tasksQuery.isPending}
              >
                {t("addTask")}
              </Button>
            )}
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
          {updateTask.isError ? <Text c="error">{t("saveError")}</Text> : null}
          {deleteTask.isError ? (
            <Text c="error">{t("deleteError")}</Text>
          ) : null}
        </div>
      </DragDropContext>
    );
  }

  return (
    <section className={styles.root}>
      <header className={styles.header}>
        <Title order={1}>{t("title")}</Title>
        <Text size="sm">{t("description")}</Text>
      </header>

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
        renderDragAndDropTasks()
      )}
    </section>
  );
}
