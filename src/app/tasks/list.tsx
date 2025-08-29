"use client";

import { trpc } from "@/lib/trpc/client";
import type { Task } from "@/server/routers/task";
import { useEffect, useMemo, useRef, useState } from "react";
import Alert from "../shared/alert";

type Page = { items: Task[]; nextCursor?: string };

// Client component that renders the task list with infinite scroll.
// Receives the first page of tasks (SSR) and an optional initial message.
export default function TaskList({
    initialPage,
    initialMsg,
}: {
    initialPage: Page;
    initialMsg?: string;
}) {
    // Local feedback message (success, warning, error)
    const [msg, setMsg] = useState<string | null>(
        initialMsg === "created"
            ? "Task created successfully."
            : initialMsg === "updated"
            ? "Task updated successfully."
            : null
    );

    // Style variant based on the initial message type
    const variant =
        initialMsg === "created" || initialMsg === "updated"
            ? "success"
            : initialMsg === "deleted"
            ? "warning"
            : ("info" as const);

    // Track which task is being deleted (to disable its button)
    const [deletingId, setDeletingId] = useState<string | null>(null);

    // Infinite query: fetch tasks page by page with cursor pagination
    const { data, isFetching, isFetchingNextPage, hasNextPage, fetchNextPage } =
        trpc.task.listInfinite.useInfiniteQuery(
            { limit: 10 },
            {
                getNextPageParam: (last) => last.nextCursor,
                // Hydrate with the SSR first page
                initialData: { pages: [initialPage], pageParams: [undefined] },
            }
        );

    // Flatten all pages into a single array of tasks
    const tasks = useMemo(
        () => data?.pages.flatMap((p) => p.items) ?? [],
        [data]
    );

    const utils = trpc.useUtils();

    // Mutation for deleting a task
    const remove = trpc.task.remove.useMutation({
        onSuccess: async () => {
            setMsg("Task deleted successfully.");
            await utils.task.listInfinite.invalidate();
        },
        onError: (e) => setMsg(e.message),
        onSettled: () => setDeletingId(null),
    });

    const sentinelRef = useRef<HTMLDivElement | null>(null);
    useEffect(() => {
        if (!hasNextPage || isFetchingNextPage) return;
        const el = sentinelRef.current;
        if (!el) return;

        const obs = new IntersectionObserver(
            (entries) => {
                if (entries[0]?.isIntersecting) {
                    fetchNextPage();
                }
            },
            { rootMargin: "200px" }
        );

        obs.observe(el);
        return () => obs.disconnect();
    }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

    // Empty state
    if (!tasks.length && !isFetching) {
        return <div className="rounded border p-4">No tasks yet.</div>;
    }

    return (
        <section className="space-y-3">
            {/* Feedback alert (clickable to dismiss) */}
            {msg && (
                <Alert variant={variant} onClose={() => setMsg(null)}>
                    {msg}
                </Alert>
            )}

            {/* Render list of tasks */}
            <ul className="space-y-2">
                {tasks.map((t) => (
                    <li
                        key={t.id}
                        className="flex items-start justify-between rounded border p-3"
                    >
                        <div>
                            <div className="font-medium">{t.title}</div>
                            {t.description && (
                                <div className="text-sm text-gray-600">
                                    {t.description}
                                </div>
                            )}
                            <div className="text-xs text-gray-400">
                                Created at{" "}
                                {new Date(t.dateCreated).toLocaleString()}
                            </div>
                        </div>

                        <div className="flex gap-2">
                            <a
                                className="rounded border px-3 py-2 hover:bg-gray-900"
                                href={`/tasks/${t.id}`}
                            >
                                Edit
                            </a>
                            <button
                                className="rounded bg-red-600 px-3 py-1 text-sm text-white hover:bg-red-700 cursor-pointer"
                                onClick={() => {
                                    setDeletingId(t.id);
                                    remove.mutate(t.id);
                                }}
                                disabled={
                                    remove.isPending && deletingId === t.id
                                }
                            >
                                {remove.isPending && deletingId === t.id
                                    ? "Deleting…"
                                    : "Delete"}
                            </button>
                        </div>
                    </li>
                ))}
            </ul>

            {/* Fallback "Load more" button for accessibility */}
            <div className="flex justify-center">
                <button
                    onClick={() => fetchNextPage()}
                    disabled={!hasNextPage || isFetchingNextPage}
                    className="mt-2 rounded border px-3 py-1 text-sm disabled:opacity-60"
                >
                    {isFetchingNextPage
                        ? "Loading…"
                        : hasNextPage
                        ? "Load more"
                        : "No more tasks"}
                </button>
            </div>

            {/* Sentinel observed by IntersectionObserver for infinite scroll */}
            {hasNextPage && <div ref={sentinelRef} className="h-8" />}
        </section>
    );
}
