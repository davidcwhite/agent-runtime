import { useState, useCallback, useRef } from "react";
import { TopNav } from "./components/layout/TopNav";
import { MetricsBar } from "./components/dashboard/MetricsBar";
import { CommandBar } from "./components/dashboard/CommandBar";
import { TaskTable } from "./components/dashboard/TaskTable";
import { TaskDetail } from "./components/task/TaskDetail";
import { useTasks } from "./hooks/useTasks";
import { useTaskStream } from "./hooks/useTaskStream";
import type { Task } from "./types";

type View = { kind: "dashboard" } | { kind: "detail"; task: Task };

export default function App() {
  const { tasks, createTask, updateTask, removeTask } = useTasks();
  const { run } = useTaskStream();
  const [view, setView] = useState<View>({ kind: "dashboard" });
  const pendingStreams = useRef<Set<string>>(new Set());

  const runningCount = tasks.filter((t) => t.status === "running").length;

  const handleSubmit = useCallback(
    async (prompt: string) => {
      const task = await createTask(prompt);

      if (pendingStreams.current.has(task.id)) return;
      pendingStreams.current.add(task.id);

      run(task.id, prompt, {
        onToken: () => {},
        onMessage: () => {},
        onComplete: (response) => {
          pendingStreams.current.delete(task.id);
          updateTask(task.id, {
            status: "complete",
            response: response.slice(0, 500),
          });
        },
        onError: (err) => {
          pendingStreams.current.delete(task.id);
          updateTask(task.id, { status: "error", error: err });
        },
      });
    },
    [createTask, run, updateTask],
  );

  const handleSelect = useCallback((task: Task) => {
    setView({ kind: "detail", task });
  }, []);

  const handleBack = useCallback(() => {
    setView({ kind: "dashboard" });
  }, []);

  return (
    <div className="h-full flex flex-col bg-surface">
      <TopNav runningCount={runningCount} totalCount={tasks.length} />

      {view.kind === "dashboard" ? (
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-5xl mx-auto px-6 py-6 space-y-6">
            <CommandBar onSubmit={handleSubmit} />
            <MetricsBar tasks={tasks} />
            <TaskTable
              tasks={tasks}
              onSelect={handleSelect}
              onRemove={removeTask}
            />
          </div>
        </main>
      ) : (
        <TaskDetail
          task={view.task}
          onBack={handleBack}
          onUpdate={updateTask}
        />
      )}
    </div>
  );
}
