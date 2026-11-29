"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import type { ApiClient } from "@/shared/api/api-client";
import { createApiClient } from "@/shared/api/create-api-client";

const ApiClientContext = createContext<ApiClient | null>(null);

export function ApiClientProvider({
  client,
  children,
}: {
  client?: ApiClient;
  children: ReactNode;
}) {
  const [fallback] = useState(() => client ?? createApiClient());

  return (
    <ApiClientContext.Provider value={client ?? fallback}>
      {children}
    </ApiClientContext.Provider>
  );
}

export function useApiClient() {
  const client = useContext(ApiClientContext);
  if (!client) {
    throw new Error("ApiClient missing");
  }
  return client;
}
