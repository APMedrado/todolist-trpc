// Root application router: composes all feature routers
// and exposes a "caller" for server-side usage (SSR).

import { router } from "./trpc";
import { taskRouter } from "./routers/task";

export const appRouter = router({
    task: taskRouter,
});

// Type of the entire API – used by the tRPC client on the frontend
export type AppRouter = typeof appRouter;

// Helper to call the router on the server (no HTTP hop).
// Used in Server Components to prefetch data (SSR).
export const createCaller = () => appRouter.createCaller({});
