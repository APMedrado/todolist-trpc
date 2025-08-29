import { createCaller } from "@/server/root";
import TaskList from "./tasks/list";
import Link from "next/link";

// Server component: SSR first page + read ?msg from the URL
export default async function Page({
    searchParams,
}: {
    // In this project, Next passes searchParams as a Promise
    searchParams: Promise<{ msg?: string }>;
}) {
    // SSR: fetch the first page on the server
    const caller = createCaller();
    const initialPage = await caller.task.listInfinite({ limit: 10 });

    // Must await before using properties
    const { msg } = await searchParams;

    return (
        <main className="mx-auto max-w-2xl p-6 space-y-6">
            <header className="flex items-center justify-between">
                <h1 className="text-2xl font-bold">To-do list</h1>
                <Link
                    href="/tasks/new"
                    className="rounded bg-blue-600 px-3 py-2 text-white hover:bg-blue-700"
                >
                    New task
                </Link>
            </header>

            {/* Hydrate client list with SSR initial data */}
            <TaskList initialPage={initialPage} initialMsg={msg} />
        </main>
    );
}
