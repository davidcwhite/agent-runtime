import { useCallback, useEffect, useReducer, useRef } from "react";
import { client, ASSISTANT_ID } from "../lib/client";
import type { Task, TaskStatus } from "../types";

type Action =
  | { type: "SET_TASKS"; tasks: Task[] }
  | { type: "ADD_TASK"; task: Task }
  | { type: "UPDATE_TASK"; id: string; patch: Partial<Task> }
  | { type: "REMOVE_TASK"; id: string };

function reducer(state: Task[], action: Action): Task[] {
  switch (action.type) {
    case "SET_TASKS":
      return action.tasks;
    case "ADD_TASK":
      return [action.task, ...state];
    case "UPDATE_TASK":
      return state.map((t) =>
        t.id === action.id ? { ...t, ...action.patch } : t,
      );
    case "REMOVE_TASK":
      return state.filter((t) => t.id !== action.id);
    default:
      return state;
  }
}

function threadToTask(thread: Record<string, any>): Task {
  const meta = thread.metadata ?? {};
  return {
    id: thread.thread_id,
    title: meta.title ?? "Untitled task",
    status: (meta.status as TaskStatus) ?? "idle",
    createdAt: thread.created_at,
    updatedAt: thread.updated_at,
    response: meta.response ?? "",
    error: meta.error,
  };
}

const POLL_MS = 4000;

export function useTasks() {
  const [tasks, dispatch] = useReducer(reducer, []);
  const polling = useRef<ReturnType<typeof setInterval> | undefined>(undefined);

  const refresh = useCallback(async () => {
    try {
      const threads = await client.threads.search({
        limit: 100,
        metadata: {},
      });
      const mapped = threads.map(threadToTask);
      mapped.sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
      );
      dispatch({ type: "SET_TASKS", tasks: mapped });
    } catch {
      /* network hiccup -- retry on next poll */
    }
  }, []);

  useEffect(() => {
    refresh();
    polling.current = setInterval(refresh, POLL_MS);
    return () => clearInterval(polling.current);
  }, [refresh]);

  const createTask = useCallback(
    async (prompt: string): Promise<Task> => {
      const title =
        prompt.length > 60 ? prompt.slice(0, 57) + "..." : prompt;
      const thread = await client.threads.create({
        metadata: { title, status: "running" },
      });
      const task = threadToTask({ ...thread, metadata: { title, status: "running" } });
      dispatch({ type: "ADD_TASK", task });
      return task;
    },
    [],
  );

  const updateTask = useCallback(
    (id: string, patch: Partial<Task>) => {
      dispatch({ type: "UPDATE_TASK", id, patch });
    },
    [],
  );

  const removeTask = useCallback(async (id: string) => {
    try {
      await client.threads.delete(id);
    } catch {
      /* already gone */
    }
    dispatch({ type: "REMOVE_TASK", id });
  }, []);

  return { tasks, createTask, updateTask, removeTask, refresh };
}
