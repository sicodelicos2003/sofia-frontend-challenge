import { MantineProvider } from "@mantine/core";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { type ComponentProps } from "react";
import { describe, expect, it, vi } from "vitest";
import { theme } from "@/shared";
import { TaskForm } from "../task-form";

vi.mock("next-intl", () => ({
  useTranslations: () => (key: string) => {
    const messages: Record<string, string> = {
      titleLabel: "Título",
      descriptionLabel: "Descripción",
      deadlineLabel: "Fecha límite",
      "errors.title_required": "El título es obligatorio.",
      "errors.title_too_long": "El título puede tener hasta 80 caracteres.",
      "errors.description_too_long":
        "La descripción puede tener hasta 500 caracteres.",
      "errors.deadline_invalid": "La fecha límite no es válida.",
    };
    return messages[key] ?? key;
  },
}));

function renderTaskForm(
  props: Omit<ComponentProps<typeof TaskForm>, "id"> & { id?: string },
) {
  const onSubmit = props.onSubmit ?? vi.fn().mockResolvedValue(undefined);
  const formId = props.id ?? "task-form";
  const view = render(
    <MantineProvider theme={theme}>
      <TaskForm id={formId} {...props} onSubmit={onSubmit} />
      <button type="submit" form={formId}>
        Save
      </button>
    </MantineProvider>,
  );
  return { onSubmit, ...view };
}

function submitForm() {
  fireEvent.click(screen.getByRole("button", { name: "Save" }));
}

// TODO(romagnoli.nicolas): Add tests for other components
describe("TaskForm", () => {
  it("when the title is empty on submit, should show title_required and not call onSubmit", async () => {
    const { onSubmit } = renderTaskForm({ onSubmit: vi.fn() });

    submitForm();

    await waitFor(() => {
      expect(screen.getByText("El título es obligatorio.")).toBeDefined();
    });
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("when values are valid on submit, should call onSubmit with parsed and trimmed values", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    renderTaskForm({ onSubmit });

    const title = screen.getByLabelText("Título");
    fireEvent.change(title, {
      target: { value: "  Write tests  " },
    });
    fireEvent.blur(title);
    const description = screen.getByLabelText("Descripción");
    fireEvent.change(description, {
      target: { value: "  Cover wiring  " },
    });
    fireEvent.blur(description);

    submitForm();

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({
        title: "Write tests",
        description: "Cover wiring",
        deadline: "",
      });
    });
  });

  it("when the deadline is invalid on submit, should show deadline_invalid and not call onSubmit", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    renderTaskForm({
      onSubmit,
      initialValues: {
        title: "Valid title",
        description: "",
        deadline: "2024-06-15",
      },
    });

    submitForm();

    await waitFor(() => {
      expect(screen.getByText("La fecha límite no es válida.")).toBeDefined();
    });
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("when initialValues are provided, should prefill the inputs", () => {
    renderTaskForm({
      initialValues: {
        title: "Existing task",
        description: "Existing description",
        deadline: "2024-06-15T09:05",
      },
      onSubmit: vi.fn(),
    });

    expect(screen.getByLabelText<HTMLInputElement>("Título").value).toBe(
      "Existing task",
    );
    expect(
      screen.getByLabelText<HTMLTextAreaElement>("Descripción").value,
    ).toBe("Existing description");
    expect(screen.getByLabelText<HTMLInputElement>("Fecha límite").value).toBe(
      "2024-06-15T09:05",
    );
  });
});
