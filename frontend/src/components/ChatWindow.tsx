import { useEffect, useRef } from "react";
import type { Message } from "../App";
import MessageBubble from "./MessageBubble";

interface Props {
  messages: Message[];
  isStreaming: boolean;
}

export default function ChatWindow({ messages, isStreaming }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center px-6">
        <div className="text-center max-w-md">
          <div className="text-4xl mb-4">&#9651;</div>
          <h2 className="text-xl font-medium text-gray-300 mb-2">
            Secure AI Agent
          </h2>
          <p className="text-sm text-gray-500 mb-6">
            Write and execute code in a policy-governed sandbox. Try one of
            these:
          </p>
          <div className="space-y-2 text-left">
            {[
              'Run `uname -a` and `python3 --version` in the sandbox.',
              "Write a Python script to generate 500 random numbers, run it, and tell me the results.",
              "List the files in the sandbox workspace and describe the environment.",
            ].map((prompt) => (
              <div
                key={prompt}
                className="px-4 py-3 rounded-lg bg-gray-900 border border-gray-800 text-sm text-gray-400"
              >
                {prompt}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
      {messages.map((msg) => (
        <MessageBubble key={msg.id} message={msg} />
      ))}
      {isStreaming &&
        messages[messages.length - 1]?.role === "assistant" &&
        messages[messages.length - 1]?.content === "" && (
          <div className="flex items-center gap-2 text-gray-500 text-sm pl-2">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Thinking...
          </div>
        )}
      <div ref={bottomRef} />
    </div>
  );
}
