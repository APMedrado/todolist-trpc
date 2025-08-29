// Next.js API entrypoint for tRPC

import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import { appRouter } from "@/server/root";

const handler = (req: Request) =>
    fetchRequestHandler({
        endpoint: "/api/trpc",
        req,
        router: appRouter,
        createContext: () => ({}),
    });

// tRPC supports both GET (queries) and POST (queries/mutations/batching)
export { handler as GET, handler as POST };
