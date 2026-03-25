export type TaskStatus = "running" | "complete" | "error" | "idle";

export interface Task {
  id: string;
  title: string;
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
  response: string;
  error?: string;
}

export interface Message {
  id: string;
  role: "user" | "assistant" | "tool";
  content: string;
}
