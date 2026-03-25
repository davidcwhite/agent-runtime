import { useCallback, useRef } from "react";
import { client, ASSISTANT_ID } from "../lib/client";
import type { Message, Task } from "../types";

interface StreamCallbacks {
  onToken: (text: string) => void;
  onMessage: (msg: Message) => void;
  onComplete: (response: string) => void;
  onError: (err: string) => void;
}

export function useTaskStream() {
  const abortRef = useRef<AbortController | undefined>(undefined);

  const run = useCallback(
    async (threadId: string, prompt: string, cb: StreamCallbacks) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      let fullResponse = "";

      try {
        const stream = client.runs.stream(threadId, ASSISTANT_ID, {
          input: { messages: [{ role: "user", content: prompt }] },
          streamMode: "messages",
          signal: controller.signal,
        });

        for await (const event of stream) {
          if (controller.signal.aborted) break;

          if (event.event === "messages/partial") {
            const chunks = Array.isArray(event.data) ? event.data : [event.data];
            for (const chunk of chunks) {
              if (chunk.type !== "ai" && chunk.type !== "AIMessageChunk") continue;

              let text = "";
              if (typeof chunk.content === "string") {
                text = chunk.content;
              } else if (Array.isArray(chunk.content)) {
                text = chunk.content
                  .filter((b: any) => b.type === "text")
                  .map((b: any) => b.text)
                  .join("");
              }

              if (text) {
                fullResponse = text;
                cb.onToken(text);
              }
            }
          }

          if (event.event === "messages/complete") {
            const chunks = Array.isArray(event.data) ? event.data : [event.data];
            for (const chunk of chunks) {
              if (chunk.type !== "ai" && chunk.type !== "AIMessageChunk") continue;
              let text = "";
              if (typeof chunk.content === "string") {
                text = chunk.content;
              } else if (Array.isArray(chunk.content)) {
                text = chunk.content
                  .filter((b: any) => b.type === "text")
                  .map((b: any) => b.text)
                  .join("");
              }
              if (text) {
                cb.onMessage({
                  id: chunk.id ?? crypto.randomUUID(),
                  role: "assistant",
                  content: text,
                });
              }
            }
          }
        }

        try {
          await client.threads.update(threadId, {
            metadata: { status: "complete", response: fullResponse.slice(0, 500) },
          });
        } catch { /* best effort metadata update */ }
        cb.onComplete(fullResponse);
      } catch (err: any) {
        if (err?.name === "AbortError") return;
        const msg = err?.message ?? "Unknown error";
        try {
          await client.threads.update(threadId, {
            metadata: { status: "error", error: msg },
          });
        } catch { /* best effort */ }
        cb.onError(msg);
      }
    },
    [],
  );

  const cancel = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  return { run, cancel };
}
