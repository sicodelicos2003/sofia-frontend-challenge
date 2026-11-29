import type { ApiClient } from "@/shared/api/api-client";
import { ApiError } from "@/shared/api/api-error";

const STORAGE_PREFIX = "sofia:";

type StoredItem = { id: number } & Record<string, unknown>;

type CollectionStore = {
  nextId: number;
  items: StoredItem[];
};

type ParsedPath =
  | { type: "collection"; collectionPath: string }
  | { type: "item"; collectionPath: string; id: number };

function emptyStore(): CollectionStore {
  return { nextId: 1, items: [] };
}

function parsePath(path: string): ParsedPath {
  const pathname = path.split("?")[0] ?? path;
  const segments = pathname.split("/").filter(Boolean);

  if (segments.length === 0) {
    throw new ApiError(400, "Invalid path");
  }

  if (segments.length % 2 === 1) {
    return { type: "collection", collectionPath: `/${segments.join("/")}` };
  }

  const idSegment = segments[segments.length - 1];
  const id = Number(idSegment);
  if (!Number.isInteger(id) || id < 1) {
    throw new ApiError(400, "Invalid id");
  }

  return {
    type: "item",
    collectionPath: `/${segments.slice(0, -1).join("/")}`,
    id,
  };
}

function storageKey(collectionPath: string) {
  return `${STORAGE_PREFIX}${collectionPath}`;
}

function readStore(collectionPath: string): CollectionStore {
  if (typeof window === "undefined") {
    return emptyStore();
  }

  const raw = window.localStorage.getItem(storageKey(collectionPath));
  if (!raw) {
    return emptyStore();
  }

  try {
    const parsed = JSON.parse(raw) as CollectionStore;
    if (typeof parsed.nextId !== "number" || !Array.isArray(parsed.items)) {
      return emptyStore();
    }
    return parsed;
  } catch {
    return emptyStore();
  }
}

function writeStore(collectionPath: string, store: CollectionStore) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(
    storageKey(collectionPath),
    JSON.stringify(store),
  );
}

function asBody(body: unknown): Record<string, unknown> {
  if (body && typeof body === "object" && !Array.isArray(body)) {
    return { ...(body as Record<string, unknown>) };
  }
  return {};
}

export class LocalStorageApiClientImpl implements ApiClient {
  async get<T>(path: string): Promise<T> {
    const parsed = parsePath(path);

    if (parsed.type === "collection") {
      return readStore(parsed.collectionPath).items.map((item) => ({
        ...item,
      })) as T;
    }

    const item = readStore(parsed.collectionPath).items.find(
      (entry) => entry.id === parsed.id,
    );
    if (!item) {
      throw new ApiError(404, "Not found");
    }
    return { ...item } as T;
  }

  async post<T>(path: string, body?: unknown): Promise<T> {
    const parsed = parsePath(path);
    if (parsed.type !== "collection") {
      throw new ApiError(400, "POST requires a collection path");
    }

    const store = readStore(parsed.collectionPath);
    const payload = asBody(body);
    delete payload.id;

    const item: StoredItem = {
      ...payload,
      id: store.nextId,
    };
    store.items.push(item);
    store.nextId += 1;
    writeStore(parsed.collectionPath, store);

    return { ...item } as T;
  }

  async put<T>(path: string, body?: unknown): Promise<T> {
    const parsed = parsePath(path);
    if (parsed.type !== "item") {
      throw new ApiError(400, "PUT requires an item path");
    }

    const store = readStore(parsed.collectionPath);
    const index = store.items.findIndex((entry) => entry.id === parsed.id);
    if (index === -1) {
      throw new ApiError(404, "Not found");
    }

    const payload = asBody(body);
    const item: StoredItem = {
      ...payload,
      id: parsed.id,
    };
    store.items[index] = item;
    writeStore(parsed.collectionPath, store);

    return { ...item } as T;
  }

  async delete(path: string): Promise<void> {
    const parsed = parsePath(path);
    if (parsed.type !== "item") {
      throw new ApiError(400, "DELETE requires an item path");
    }

    const store = readStore(parsed.collectionPath);
    const nextItems = store.items.filter((entry) => entry.id !== parsed.id);
    if (nextItems.length === store.items.length) {
      throw new ApiError(404, "Not found");
    }

    store.items = nextItems;
    writeStore(parsed.collectionPath, store);
  }
}
