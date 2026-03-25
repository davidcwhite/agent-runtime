import { useEffect, useRef, useState, useCallback } from "react";
import type { Task, Message } from "../../types";
import { StatusBadge } from "../dashboard/StatusBadge";
import { useTaskStream } from "../../hooks/useTaskStream";
import { client } from "../../lib/client";

interface TaskDetailProps {
  task: Task;
  onBack: () => void;
  onUpdate: (id: string, patch: Partial<Task>) => void;
}

export function TaskDetail({ task, onBack, onUpdate }: TaskDetailProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [streamingText, setStreamingText] = useState("");
  const [loading, setLoading] = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);
  const { run, cancel } = useTaskStream();
  const hasStarted = useRef(false);

  useEffect(() => {
    let cancelled = false;

    async function loadHistory() {
      try {
        const state = await client.threads.getState(task.id);
        const values = state?.values as Record<string, any> | undefined;
        const history = values?.messages ?? [];
        if (!cancelled) {
          setMessages(
            history.map((m: any, i: number) => ({
              id: m.id ?? `hist-${i}`,
              role: m.type === "human" ? "user" : "assistant",
              content:
                typeof m.content === "string"
                  ? m.content
                  : Array.isArray(m.content)
                    ? m.content
                        .filter((b: any) => b.type === "text")
                        .map((b: any) => b.text)
                        .join("")
                    : "",
            })),
          );
        }
      } catch {
        /* no history yet */
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadHistory();
    return () => { cancelled = true; };
  }, [task.id]);

  useEffect(() => {
    if (task.status !== "running" || hasStarted.current) return;
    hasStarted.current = true;

    const userMsg = messages.find((m) => m.role === "user");
    if (!userMsg) return;

    run(task.id, userMsg.content, {
      onToken: (text) => setStreamingText(text),
      onMessage: (msg) => {
        setMessages((prev) => [...prev, msg]);
        setStreamingText("");
      },
      onComplete: (response) => {
        setStreamingText("");
        onUpdate(task.id, { status: "complete", response: response.slice(0, 500) });
      },
      onError: (err) => {
        setStreamingText("");
        onUpdate(task.id, { status: "error", error: err });
      },
    });

    return () => cancel();
  }, [task.id, task.status, messages, run, cancel, onUpdate]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamingText]);

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center gap-3 px-6 py-3 border-b border-outline-variant/15 bg-surface-container-lowest shrink-0">
        <button
          onClick={onBack}
          className="flex items-center gap-1 text-on-surface-variant hover:text-on-surface transition-colors"
        >
          <span className="material-symbols-outlined" style={{ fontSize: 20 }}>
            arrow_back
          </span>
          <span className="text-sm font-label">Back</span>
        </button>
        <div className="h-4 w-px bg-outline-variant/20" />
        <h2 className="font-headline font-semibold text-on-surface truncate flex-1">
          {task.title}
        </h2>
        <StatusBadge status={task.status} />
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
        {loading && (
          <div className="flex items-center justify-center py-12">
            <span className="material-symbols-outlined animate-spin text-on-surface-variant/40" style={{ fontSize: 28 }}>
              progress_activity
            </span>
          </div>
        )}

        {messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} />
        ))}

        {streamingText && (
          <div className="bg-surface-container rounded-xl px-4 py-3">
            <p className="text-xs font-label text-on-surface-variant/60 mb-1.5 flex items-center gap-1">
              <span className="material-symbols-outlined animate-spin" style={{ fontSize: 14 }}>
                progress_activity
              </span>
              Generating...
            </p>
            <div className="prose text-sm text-on-surface font-body whitespace-pre-wrap">
              {streamingText}
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>
    </div>
  );
}

function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === "user";

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-2xl rounded-xl px-4 py-3 ${
          isUser
            ? "bg-primary text-on-primary"
            : "bg-surface-container text-on-surface"
        }`}
      >
        <div className="prose text-sm font-body whitespace-pre-wrap">
          {message.content}
        </div>
      </div>
    </div>
  );
}
