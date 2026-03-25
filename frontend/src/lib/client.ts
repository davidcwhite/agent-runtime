import { Client } from "@langchain/langgraph-sdk";

export const client = new Client({
  apiUrl: `${window.location.origin}/api`,
});

export const ASSISTANT_ID = "agent";
