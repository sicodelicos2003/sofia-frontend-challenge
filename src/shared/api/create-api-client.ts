import type { ApiClient } from "@/shared/api/api-client";
import { LocalStorageApiClientImpl } from "@/shared/api/local-storage-api-client-impl";
import { getAppEnv } from "@/shared/env";

export function createApiClient(): ApiClient {
  switch (getAppEnv()) {
    case "local":
      return new LocalStorageApiClientImpl();
    default:
      throw new Error(`Unsupported APP_ENV: ${getAppEnv()}`);
  }
}
