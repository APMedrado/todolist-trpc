/**
 * Task router: in-memory data + CRUD + cursor pagination.
 * Notes:
 * - Data lives in-process to match the challenge (no DB).
 * - Validation with Zod; semantic errors via TRPCError.
 * - Sorted by descending creation time for stable pagination.
 */

import { z } from "zod";
import { router, publicProcedure } from "../trpc";
import { TRPCError } from "@trpc/server";

export type Task = {
    id: string;
    title: string; // titulo
    description?: string; // descricao
    dateCreated: number; // dataCriacao
};

// Seed (plenty of data for infinite scroll demo)
const SEED_COUNT = 50;
function seedTasks(count: number): Task[] {
    const now = Date.now();
    return Array.from({ length: count }, (_, i) => ({
        id: crypto.randomUUID(),
        title: `Task #${count - i}`,
        description:
            i % 4 === 0
                ? `Auto-generated description for task #${count - i}`
                : undefined,
        dateCreated: now - i * 60_000, // 1min apart
    }));
}

let tasks: Task[] = seedTasks(SEED_COUNT);

export const taskRouter = router({
    // Cursor-based listing for infinite scroll
    // Returns "items" and optional "nextCursor" (the last item id)
    listInfinite: publicProcedure
        .input(
            z.object({
                cursor: z.string().nullish(),
                limit: z.number().int().min(1).max(50).optional(),
            })
        )
        .query(({ input }) => {
            const limit = input?.limit ?? 10;

            const sorted = [...tasks].sort(
                (a, b) => b.dateCreated - a.dateCreated
            );

            let start = 0;
            if (input?.cursor) {
                const idx = sorted.findIndex((t) => t.id === input.cursor);
                start = idx >= 0 ? idx + 1 : 0;
            }

            const items = sorted.slice(start, start + limit);
            const nextCursor =
                items.length === limit ? items[items.length - 1].id : undefined;

            return { items, nextCursor };
        }),

    // Fetch a single task by id (used by the Edit page SSR)
    getById: publicProcedure.input(z.string()).query(({ input: id }) => {
        const task = tasks.find((t) => t.id === id);
        if (!task)
            throw new TRPCError({
                code: "NOT_FOUND",
                message: "Task not found",
            });
        return task;
    }),

    // Create a new task (title required)
    create: publicProcedure
        .input(
            z.object({
                title: z.string().min(1, "Title is required"),
                description: z.string().optional(),
            })
        )
        .mutation(({ input }) => {
            const t: Task = {
                id: crypto.randomUUID(),
                title: input.title.trim(),
                description: input.description?.trim() || undefined,
                dateCreated: Date.now(),
            };
            // Add to the top so the newest items appear first
            tasks.unshift(t);
            return t;
        }),

    // Update an existing task by id
    update: publicProcedure
        .input(
            z.object({
                id: z.string(),
                title: z.string().min(1, "Title is required"),
                description: z.string().optional(),
            })
        )
        .mutation(({ input }) => {
            const idx = tasks.findIndex((t) => t.id === input.id);
            if (idx === -1)
                throw new TRPCError({
                    code: "NOT_FOUND",
                    message: "Task not found",
                });
            tasks[idx] = {
                ...tasks[idx],
                title: input.title.trim(),
                description: input.description?.trim() || undefined,
            };
            return tasks[idx];
        }),

    // Delete a task by id
    remove: publicProcedure.input(z.string()).mutation(({ input: id }) => {
        const before = tasks.length;
        tasks = tasks.filter((t) => t.id !== id);
        if (tasks.length === before)
            throw new TRPCError({
                code: "NOT_FOUND",
                message: "Task not found",
            });
        return { success: true };
    }),
});
