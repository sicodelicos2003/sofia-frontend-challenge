import { waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { tasksKeys } from "@/features/tasks/keys";
import { useDeleteTask } from "../use-delete-task";
import { createApiMock, renderHookWithApi } from "./test-utils";

// TODO(romagnoli.nicolas): Add tests for other hooks
describe("useDeleteTask", () => {
  it("when the delete succeeds, should remove the task and invalidate the list", async () => {
    const api = createApiMock();
    vi.mocked(api.delete).mockResolvedValue(undefined);

    const { result, queryClient } = renderHookWithApi(
      () => useDeleteTask(),
      api,
    );
    const invalidate = vi.spyOn(queryClient, "invalidateQueries");

    result.current.mutate(4);

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(api.delete).toHaveBeenCalledWith(`${tasksKeys.apiPath}/4`);
    expect(invalidate).toHaveBeenCalledWith({
      queryKey: tasksKeys.queryKeys.list,
    });
  });

  it("when the delete fails, should not invalidate the list", async () => {
    const api = createApiMock();
    vi.mocked(api.delete).mockRejectedValue(new Error("fail"));

    const { result, queryClient } = renderHookWithApi(
      () => useDeleteTask(),
      api,
    );
    const invalidate = vi.spyOn(queryClient, "invalidateQueries");

    result.current.mutate(4);

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(invalidate).not.toHaveBeenCalled();
  });
});
