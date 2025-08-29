import TaskForm from "../form";

export default function NewTaskPage() {
    return (
        <main className="mx-auto max-w-xl p-6 space-y-6">
            <h1 className="text-2xl font-bold">New Task</h1>
            <TaskForm />
        </main>
    );
}
