import { MantineProvider } from "@mantine/core";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { type ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { theme } from "@/shared";
import { useCreateTask } from "@/features/tasks/hooks/use-create-task";
import { useDeleteTask } from "@/features/tasks/hooks/use-delete-task";
import { useTasks } from "@/features/tasks/hooks/use-tasks";
import { useUpdateTask } from "@/features/tasks/hooks/use-update-task";
import { TaskStatus, type Task } from "@/features/tasks/models/task";
import { TasksScreen } from "../tasks-screen";

vi.mock("@mantine/core", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@mantine/core")>();
  function Modal({
    opened,
    title,
    children,
  }: {
    opened: boolean;
    title?: ReactNode;
    children?: ReactNode;
  }) {
    if (!opened) return null;
    return (
      <div role="dialog">
        {title ? <div>{title}</div> : null}
        {children}
      </div>
    );
  }
  return { ...actual, Modal };
});

vi.mock("next-intl", () => ({
  useTranslations: () => (key: string) => {
    const messages: Record<string, string> = {
      title: "Tareas",
      description: "Descripción de la pantalla",
      addTask: "Agregar tarea",
      createTitle: "Nueva tarea",
      editTitle: "Editar tarea",
      save: "Guardar",
      titleLabel: "Título",
      descriptionLabel: "Descripción",
      deadlineLabel: "Fecha límite",
      submit: "Agregar",
      cancel: "Cancelar",
      pendingTitle: "Pendientes",
      completedTitle: "Completadas",
      emptyPending: "No hay tareas pendientes.",
      emptyCompleted: "No hay tareas completadas.",
      delete: "Eliminar",
      deleteConfirmTitle: "Eliminar tarea",
      deleteConfirmBody: "¿Querés eliminar esta tarea pendiente?",
      deleteConfirm: "Eliminar",
      deleteCancel: "Cancelar",
      deleteError: "No se pudo eliminar la tarea.",
      loadError: "No se pudieron cargar las tareas.",
      saveError: "No se pudo guardar la tarea.",
      view: "Ver",
      close: "Cerrar",
      edit: "Editar",
    };
    return messages[key] ?? key;
  },
  useLocale: () => "es",
}));

vi.mock("@/features/tasks/hooks/use-tasks", () => ({
  useTasks: vi.fn(),
}));

vi.mock("@/features/tasks/hooks/use-create-task", () => ({
  useCreateTask: vi.fn(),
}));

vi.mock("@/features/tasks/hooks/use-update-task", () => ({
  useUpdateTask: vi.fn(),
}));

vi.mock("@/features/tasks/hooks/use-delete-task", () => ({
  useDeleteTask: vi.fn(),
}));

function task(partial: Partial<Task> & Pick<Task, "id" | "title">): Task {
  return {
    status: TaskStatus.Pending,
    order: 0,
    ...partial,
  };
}

function mutationMock() {
  return {
    mutate: vi.fn(),
    mutateAsync: vi.fn(),
    reset: vi.fn(),
    isPending: false,
    isError: false,
  };
}

function stubHooks({
  query = {},
  create = mutationMock(),
  update = mutationMock(),
  remove = mutationMock(),
}: {
  query?: {
    data?: Task[];
    isPending?: boolean;
    isError?: boolean;
  };
  create?: ReturnType<typeof mutationMock>;
  update?: ReturnType<typeof mutationMock>;
  remove?: ReturnType<typeof mutationMock>;
} = {}) {
  vi.mocked(useTasks).mockReturnValue({
    data: query.data,
    isPending: query.isPending ?? false,
    isError: query.isError ?? false,
  } as ReturnType<typeof useTasks>);
  vi.mocked(useCreateTask).mockReturnValue(
    create as unknown as ReturnType<typeof useCreateTask>,
  );
  vi.mocked(useUpdateTask).mockReturnValue(
    update as unknown as ReturnType<typeof useUpdateTask>,
  );
  vi.mocked(useDeleteTask).mockReturnValue(
    remove as unknown as ReturnType<typeof useDeleteTask>,
  );
  return { create, update, remove };
}

function renderScreen() {
  return render(
    <MantineProvider theme={theme}>
      <TasksScreen />
    </MantineProvider>,
  );
}

const pending = task({
  id: 1,
  title: "Write tests",
  status: TaskStatus.Pending,
});
const completed = task({
  id: 2,
  title: "Ship",
  status: TaskStatus.Completed,
  order: 1,
});

describe("TasksScreen", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("when the list is loading, should show skeleton placeholders and disable add task", () => {
    stubHooks({ query: { isPending: true } });
    const { container } = renderScreen();

    expect(screen.getByText("Pendientes")).toBeDefined();
    expect(screen.getByText("Completadas")).toBeDefined();
    expect(
      container.querySelectorAll(".mantine-Skeleton-root[data-visible='true']"),
    ).toHaveLength(2);
    expect(
      (
        screen.getByRole("button", {
          name: "Agregar tarea",
        }) as HTMLButtonElement
      ).disabled,
    ).toBe(true);
    expect(screen.queryByText("No hay tareas pendientes.")).toBeNull();
  });

  it("when the list fails to load, should show the load error", () => {
    stubHooks({ query: { isError: true } });
    renderScreen();

    expect(screen.getByText("No se pudieron cargar las tareas.")).toBeDefined();
    expect(screen.queryByText("Pendientes")).toBeNull();
  });

  it("when the list loads, should show both columns and the add action", () => {
    stubHooks({ query: { data: [pending, completed] } });
    renderScreen();

    expect(screen.getByText("Pendientes")).toBeDefined();
    expect(screen.getByText("Completadas")).toBeDefined();
    expect(screen.getByText("Write tests")).toBeDefined();
    expect(screen.getByText("Ship")).toBeDefined();
    expect(screen.getByText("Ship").closest("button")).toBeNull();
    expect(screen.getByRole("button", { name: "Agregar tarea" })).toBeDefined();
  });

  it("when deleting a pending task, should ask for confirmation and not mutate until confirmed", () => {
    const { remove } = stubHooks({ query: { data: [pending] } });
    renderScreen();

    const row = screen.getByText("Write tests").closest("li");
    if (!row) throw new Error("pending row not found");
    fireEvent.click(within(row).getByRole("button", { name: "Eliminar" }));

    expect(
      screen.getByText("¿Querés eliminar esta tarea pendiente?"),
    ).toBeDefined();
    expect(remove.mutate).not.toHaveBeenCalled();

    const dialog = screen.getByRole("dialog");
    fireEvent.click(within(dialog).getByRole("button", { name: "Eliminar" }));

    expect(remove.mutate).toHaveBeenCalledWith(pending.id, expect.any(Object));
  });

  it("when deleting a completed task, should mutate immediately without confirmation", () => {
    const { remove } = stubHooks({ query: { data: [completed] } });
    renderScreen();

    const row = screen.getByText("Ship").closest("li");
    if (!row) throw new Error("completed row not found");
    fireEvent.click(within(row).getByRole("button", { name: "Eliminar" }));

    expect(
      screen.queryByText("¿Querés eliminar esta tarea pendiente?"),
    ).toBeNull();
    expect(remove.mutate).toHaveBeenCalledWith(completed.id);
  });

  it("when add task is clicked, should replace the button with the create form", () => {
    stubHooks({ query: { data: [] } });
    renderScreen();

    fireEvent.click(screen.getByRole("button", { name: "Agregar tarea" }));

    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.queryByRole("button", { name: "Agregar tarea" })).toBeNull();
    expect(screen.getByLabelText("Título")).toBeDefined();
  });

  it("when the create form is cancelled, should show the add button again", () => {
    stubHooks({ query: { data: [] } });
    renderScreen();

    fireEvent.click(screen.getByRole("button", { name: "Agregar tarea" }));
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));

    expect(screen.getByRole("button", { name: "Agregar tarea" })).toBeDefined();
    expect(screen.queryByLabelText("Título")).toBeNull();
  });

  it("when a pending task is edited, should show the edit form in the card", () => {
    stubHooks({ query: { data: [pending] } });
    renderScreen();

    fireEvent.click(screen.getByRole("button", { name: "Editar" }));

    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByLabelText<HTMLInputElement>("Título").value).toBe(
      "Write tests",
    );
    expect(
      screen
        .getByLabelText("Título")
        .closest("[data-rbd-drag-handle-draggable-id]"),
    ).toBeNull();
  });

  it("when the edit form is cancelled, should show the task again", () => {
    stubHooks({ query: { data: [pending] } });
    renderScreen();

    fireEvent.click(screen.getByRole("button", { name: "Editar" }));
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));

    expect(screen.getByText("Write tests")).toBeDefined();
    expect(screen.queryByLabelText("Título")).toBeNull();
  });
});
