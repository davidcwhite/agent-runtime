/**
 * Quick smoke test: creates a thread, streams a run, and prints
 * extracted AI text chunks. Run with: node test-stream.mjs
 *
 * Tests both direct (port 2024) and proxied (port 3000) connections.
 */

const DIRECT_URL = "http://localhost:2024";
const PROXY_URL = "http://localhost:3000/api";

async function testEndpoint(label, baseUrl) {
  process.stdout.write(`\n--- ${label} (${baseUrl}) ---\n`);

  // 1. Create thread
  const threadRes = await fetch(`${baseUrl}/threads`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{}",
  });
  if (!threadRes.ok) {
    console.error(`  FAIL: create thread → ${threadRes.status} ${threadRes.statusText}`);
    return false;
  }
  const thread = await threadRes.json();
  console.log(`  Thread created: ${thread.thread_id}`);

  // 2. Stream a run
  const streamRes = await fetch(`${baseUrl}/threads/${thread.thread_id}/runs/stream`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      assistant_id: "agent",
      input: { messages: [{ role: "user", content: "Say hello in exactly 5 words" }] },
      stream_mode: ["messages-tuple"],
    }),
  });
  if (!streamRes.ok) {
    console.error(`  FAIL: stream run → ${streamRes.status} ${streamRes.statusText}`);
    return false;
  }

  const text = await streamRes.text();
  const lines = text.split("\n");
  let fullResponse = "";

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.startsWith("data: ")) {
      try {
        const data = JSON.parse(line.slice(6));
        if (Array.isArray(data) && data.length >= 2) {
          const [msg] = data;
          if (msg.type === "AIMessageChunk" && Array.isArray(msg.content)) {
            for (const block of msg.content) {
              if (block.type === "text" && block.text) {
                fullResponse += block.text;
              }
            }
          }
        }
      } catch {
        // skip non-JSON lines
      }
    }
  }

  if (fullResponse) {
    console.log(`  Response: "${fullResponse.trim()}"`);
    console.log(`  PASS`);
    return true;
  } else {
    console.error(`  FAIL: no AI text extracted from stream`);
    return false;
  }
}

async function main() {
  console.log("Smoke-testing LangGraph streaming...\n");
  const results = [];

  results.push(await testEndpoint("Direct", DIRECT_URL));
  results.push(await testEndpoint("Proxy", PROXY_URL));

  console.log("\n" + "=".repeat(40));
  console.log(results.every(Boolean) ? "ALL PASSED" : "SOME FAILED");
}

main().catch(console.error);
