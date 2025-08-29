"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { httpBatchLink } from "@trpc/client";
import { trpc } from "@/lib/trpc/client";
import { ReactNode, useState } from "react";

// Provides the app-wide clients:
// - React Query cache (QueryClient)
// - tRPC client (points to /api/trpc using HTTP batching)
export default function Providers({ children }: { children: ReactNode }) {
    // create once per app runtime (stable instances)
    const [queryClient] = useState(() => new QueryClient());
    const [trpcClient] = useState(() =>
        trpc.createClient({
            links: [
                // Batches multiple procedure calls into a single HTTP request
                httpBatchLink({
                    url: "/api/trpc",
                }),
            ],
        })
    );

    // Expose both contexts so any client component can use tRPC hooks / queries.
    return (
        <trpc.Provider client={trpcClient} queryClient={queryClient}>
            <QueryClientProvider client={queryClient}>
                {children}
            </QueryClientProvider>
        </trpc.Provider>
    );
}
