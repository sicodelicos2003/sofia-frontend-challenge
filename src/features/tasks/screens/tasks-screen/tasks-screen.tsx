"use client";

import { Button, Text, Title } from "@mantine/core";
import { useTranslations } from "next-intl";
import { TASKS_NAMESPACE } from "@/features/tasks/config";

import styles from "@/features/tasks/screens/tasks-screen/tasks-screen.module.css";
import { TaskList } from "@/features/tasks/components/task-list/task-list";

export function TasksScreen() {
  const t = useTranslations(TASKS_NAMESPACE);

  return (
    <section className={styles.root}>
      <header className={styles.header}>
        <Title order={1}>{t("title")}</Title>
        <Text size="sm">{t("description")}</Text>
      </header>

      <div className={styles.lists}>
        <div className={styles.listContainer}>
          <TaskList
            title={t("pendingTitle")}

            emptyLabel={t("emptyPending")}
          />
          <Button>{t("addTask")}</Button>
        </div>
        <div className={styles.listContainer}>
          <TaskList
            title={t("completedTitle")}
            emptyLabel={t("emptyCompleted")}
          />
        </div>
      </div>
    </section>
  );
}
