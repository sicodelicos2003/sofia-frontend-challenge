import { beforeEach, describe, expect, it } from "vitest";
import { LocalStorageApiClientImpl } from "../local-storage-api-client-impl";
import { TaskStatus } from "@/features/tasks/models/task";

const collection = "/tasks";

async function expectApiError(
  promise: Promise<unknown>,
  status: number,
  message: string,
) {
  await expect(promise).rejects.toEqual(
    expect.objectContaining({
      name: "ApiError",
      status,
      message,
    }),
  );
}

describe("LocalStorageApiClientImpl", () => {
  let api: LocalStorageApiClientImpl;

  beforeEach(() => {
    localStorage.clear();
    api = new LocalStorageApiClientImpl();
  });

  it("when the path is empty, should throw 400", async () => {
    await expectApiError(api.get(""), 400, "Invalid path");
    await expectApiError(api.get("/"), 400, "Invalid path");
  });

  it("when the collection is empty, should return an empty list", async () => {
    await expect(api.get(collection)).resolves.toEqual([]);
  });

  it("when posting to a collection, should assign incremental ids and ignore body id", async () => {
    const first = await api.post(collection, {
      id: 99,
      title: "Write tests",
      status: TaskStatus.Pending,
    });
    const second = await api.post(collection, { title: "Ship" });

    expect(first).toEqual({
      id: 1,
      title: "Write tests",
      status: TaskStatus.Pending,
    });
    expect(second).toMatchObject({ id: 2, title: "Ship" });
    await expect(api.get(collection)).resolves.toEqual([first, second]);
  });

  it("when getting, putting and deleting an item, should persist the changes", async () => {
    await api.post(collection, { title: "Write tests" });

    await expect(api.get(`${collection}/1`)).resolves.toEqual({
      id: 1,
      title: "Write tests",
    });

    const updated = await api.put(`${collection}/1`, {
      title: "Ship",
      status: TaskStatus.Completed,
    });
    expect(updated).toEqual({
      id: 1,
      title: "Ship",
      status: TaskStatus.Completed,
    });
    await expect(api.get(`${collection}/1`)).resolves.toEqual(updated);

    await api.delete(`${collection}/1`);
    await expect(api.get(collection)).resolves.toEqual([]);
  });

  it("when the item does not exist, should throw 404", async () => {
    await expectApiError(api.get(`${collection}/1`), 404, "Not found");
    await expectApiError(
      api.put(`${collection}/1`, { title: "Nope" }),
      404,
      "Not found",
    );
    await expectApiError(api.delete(`${collection}/1`), 404, "Not found");
  });

  it("when posting to an item path, should throw 400", async () => {
    await expectApiError(
      api.post(`${collection}/1`, { title: "Nope" }),
      400,
      "POST requires a collection path",
    );
  });

  it("when putting or deleting a collection path, should throw 400", async () => {
    await expectApiError(
      api.put(collection, { title: "Nope" }),
      400,
      "PUT requires an item path",
    );
    await expectApiError(
      api.delete(collection),
      400,
      "DELETE requires an item path",
    );
  });

  it("when the id is not a positive integer, should throw 400", async () => {
    await expectApiError(api.get(`${collection}/abc`), 400, "Invalid id");
    await expectApiError(api.get(`${collection}/0`), 400, "Invalid id");
    await expectApiError(api.get(`${collection}/-1`), 400, "Invalid id");
  });

  it("when stored JSON is corrupt, should treat the collection as empty", async () => {
    localStorage.setItem("sofia:/tasks", "{not-json");
    await expect(api.get(collection)).resolves.toEqual([]);
  });

  it("when the path has a query string, should ignore it", async () => {
    await api.post(`${collection}?x=1`, { title: "Write tests" });
    await expect(api.get(`${collection}?x=1`)).resolves.toEqual([
      { id: 1, title: "Write tests" },
    ]);
  });
});
