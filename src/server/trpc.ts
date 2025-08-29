// Bootstraps tRPC on the server side.
// Exposes helpers to declare routers and procedures.

import { initTRPC } from "@trpc/server";

const t = initTRPC.create();

export const router = t.router;
export const publicProcedure = t.procedure;
