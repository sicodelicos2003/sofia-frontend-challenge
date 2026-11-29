"use client";

import { Text, Title } from "@mantine/core";
import styles from "@/features/tasks/components/task-list/task-list.module.css";

type TaskListProps = {
  title: string;
  emptyLabel: string;
};

export function TaskList({ title, emptyLabel }: TaskListProps) {
  return (
    <section className={styles.section}>
      <Title order={2}>{title}</Title>

      <div className={styles.empty}>
        <Text c="dimmed">{emptyLabel}</Text>
      </div>
    </section>
  );
}
