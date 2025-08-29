import { createCaller } from "@/server/root";
import TaskForm from "../form";
import { notFound } from "next/navigation";

export default async function EditTaskPage({
    params,
}: {
    params: { id: string };
}) {
    const caller = createCaller();

    try {
        const task = await caller.task.getById(params.id);
        return (
            <main className="mx-auto max-w-xl p-6 space-y-6">
                <h1 className="text-2xl font-bold">Edit Task</h1>
                <TaskForm task={task} />
            </main>
        );
    } catch {
        return notFound();
    }
}
