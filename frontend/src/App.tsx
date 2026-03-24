import { useState, useCallback } from "react";
import { Client } from "@langchain/langgraph-sdk";
import ChatWindow from "./components/ChatWindow";
import InputBar from "./components/InputBar";

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

const client = new Client({ apiUrl: `${window.location.origin}/api` });

export default function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [threadId, setThreadId] = useState<string | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);

  const sendMessage = useCallback(
    async (content: string) => {
      const userMessage: Message = {
        id: crypto.randomUUID(),
        role: "user",
        content,
      };
      setMessages((prev) => [...prev, userMessage]);
      setIsStreaming(true);

      try {
        let currentThreadId = threadId;
        if (!currentThreadId) {
          const thread = await client.threads.create();
          currentThreadId = thread.thread_id;
          setThreadId(currentThreadId);
        }

        const assistantMessage: Message = {
          id: crypto.randomUUID(),
          role: "assistant",
          content: "",
        };
        setMessages((prev) => [...prev, assistantMessage]);

        const stream = client.runs.stream(currentThreadId, "agent", {
          input: {
            messages: [{ role: "user", content }],
          },
          streamMode: "messages-tuple",
        });

        for await (const event of stream) {
          if (event.event !== "messages") continue;
          if (!Array.isArray(event.data) || event.data.length < 2) continue;

          const [messageData] = event.data;
          if (messageData.type !== "AIMessageChunk") continue;

          const blocks = messageData.content;
          let textContent = "";

          if (typeof blocks === "string") {
            textContent = blocks;
          } else if (Array.isArray(blocks)) {
            textContent = blocks
              .filter((b: { type: string }) => b.type === "text")
              .map((b: { text: string }) => b.text ?? "")
              .join("");
          }

          if (!textContent) continue;

          setMessages((prev) => {
            const updated = [...prev];
            const last = updated[updated.length - 1];
            if (last?.role === "assistant") {
              updated[updated.length - 1] = {
                ...last,
                content: last.content + textContent,
              };
            }
            return updated;
          });
        }
      } catch (err) {
        console.error("Stream error:", err);
        setMessages((prev) => [
          ...prev.filter((m) => m.role !== "assistant" || m.content !== ""),
          {
            id: crypto.randomUUID(),
            role: "assistant",
            content: `Error: ${err instanceof Error ? err.message : "Something went wrong. Is the backend running?"}`,
          },
        ]);
      } finally {
        setIsStreaming(false);
      }
    },
    [threadId],
  );

  const handleNewChat = useCallback(() => {
    setMessages([]);
    setThreadId(null);
  }, []);

  return (
    <div className="flex flex-col h-full max-w-4xl mx-auto">
      <header className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
        <div>
          <h1 className="text-lg font-semibold text-gray-100">
            Agent Runtime
          </h1>
          <p className="text-xs text-gray-500">
            DeepAgents + OpenShell + OpenAI
          </p>
        </div>
        <button
          onClick={handleNewChat}
          className="px-3 py-1.5 text-sm rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 transition-colors"
        >
          New chat
        </button>
      </header>

      <ChatWindow messages={messages} isStreaming={isStreaming} />
      <InputBar onSend={sendMessage} disabled={isStreaming} />
    </div>
  );
}
