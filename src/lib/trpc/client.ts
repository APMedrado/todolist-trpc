// Exposes a typed tRPC "namespace" for React
// Types are inferred from AppRouter (server) -> end-to-end type safety

"use client";

import { createTRPCReact } from "@trpc/react-query";
import type { AppRouter } from "@/server/root";

export const trpc = createTRPCReact<AppRouter>();
