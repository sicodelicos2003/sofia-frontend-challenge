"use client";

import { MantineProvider } from "@mantine/core";
import { QueryClientProvider } from "@tanstack/react-query";
import { ApiClientProvider, getQueryClient, theme } from "@/shared";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <MantineProvider theme={theme}>
      <QueryClientProvider client={getQueryClient()}>
        <ApiClientProvider>{children}</ApiClientProvider>
      </QueryClientProvider>
    </MantineProvider>
  );
}
