"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { AuthProvider } from "@/context/AuthContext";

// Everything the whole app needs, in one client component, so layout.tsx stays a server component
export function Providers({ children }: { children: ReactNode }) {
  // useState so each browser tab creates the QueryClient once, not on every render
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000, // data younger than 30s is reused without asking the server again
            retry: 1, // one retry on failure, then show the error state
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>{children}</AuthProvider>
    </QueryClientProvider>
  );
}
