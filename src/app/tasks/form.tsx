"use client";

import { trpc } from "@/lib/trpc/client";
import type { Task } from "@/server/routers/task";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Alert from "../shared/alert";

// Reusable form for Create and Edit flows.
// Uses mutations for submit and redirects back to the list with ?msg=...
export default function TaskForm({ task }: { task?: Task }) {
    const router = useRouter();
    const utils = trpc.useUtils();

    // Local form state (controlled inputs)
    const [title, setTitle] = useState(task?.title ?? "");
    const [description, setDescription] = useState(task?.description ?? "");
    const [msg, setMsg] = useState<string | null>(null);

    // Create mutation: on success, refresh list and redirect with feedback flag
    const create = trpc.task.create.useMutation({
        onSuccess: async () => {
            await utils.task.listInfinite.invalidate();
            router.push("/?msg=created");
        },
        onError: (e) => setMsg(e.message),
    });

    // Update mutation: same redirect pattern
    const update = trpc.task.update.useMutation({
        onSuccess: async () => {
            await utils.task.listInfinite.invalidate();
            router.push("/?msg=updated");
        },
        onError: (e) => setMsg(e.message),
    });

    // Basic client-side validation (title cannot be blank)
    const onSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim()) {
            setMsg("Title is required");
            return;
        }
        if (task) {
            update.mutate({ id: task.id, title, description });
        } else {
            create.mutate({ title, description });
        }
    };

    const busy = create.isPending || update.isPending;

    return (
        <form onSubmit={onSubmit} className="space-y-4">
            {/* Error feedback (dismiss to clear) */}
            {msg && (
                <Alert
                    variant="error"
                    onClose={() => setMsg(null)}
                    role="alert"
                >
                    {msg}
                </Alert>
            )}

            <div className="space-y-1">
                <label className="text-sm font-medium">Title *</label>
                <input
                    className="w-full rounded border px-3 py-2"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                />
            </div>

            <div className="space-y-1">
                <label className="text-sm font-medium">Description</label>
                <textarea
                    className="w-full rounded border px-3 py-2"
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                />
            </div>

            <div className="flex gap-2">
                <button
                    type="submit"
                    disabled={busy}
                    className="rounded bg-blue-600 px-3 py-2 text-white hover:bg-blue-700 disabled:opacity-60 cursor-pointer"
                >
                    {busy ? "Saving…" : task ? "Update" : "Create"}
                </button>

                <button
                    type="button"
                    className="rounded border px-3 py-2 hover:bg-gray-900 cursor-pointer"
                    onClick={() => router.back()}
                >
                    Cancel
                </button>
            </div>
        </form>
    );
}
