import { HumanMessage } from "@langchain/core/messages";
import {
  END,
  MemorySaver,
  MessagesZodState,
  START,
  StateGraph,
} from "@langchain/langgraph";
import { ToolNode, toolsCondition } from "@langchain/langgraph/prebuilt";

import rl from "../../utils/readline.js";
import { fileTools } from "../tools/file.tools.js";
import { LLMNode } from "./node.js";

const EXIT_COMMANDS = new Set(["exit", "quit", "q"]);

const graph = new StateGraph(MessagesZodState)
  .addNode("agent", LLMNode)
  .addNode("tools", new ToolNode(fileTools))
  .addEdge(START, "agent")
  .addConditionalEdges("agent", toolsCondition, {
    tools: "tools",
    [END]: END,
  })
  .addEdge("tools", "agent")
  .compile({ checkpointer: new MemorySaver() });

export default async function initGraph(apikey, options = {}) {
  const config = {
    configurable: { thread_id: "beta-cli", apikey, ...options },
  };

  console.log("Chat started. Type 'exit' to quit.");

  while (true) {
    const answer = await rl.question("[You] ");
    const input = answer.trim();

    if (!input) continue;

    if (EXIT_COMMANDS.has(input.toLowerCase())) {
      console.log("Goodbye.");
      break;
    }

    try {
      let previousCount = 0;

      try {
        const snapshot = await graph.getState(config);
        previousCount = snapshot?.values?.messages?.length ?? 0;
      } catch {
        previousCount = 0;
      }

      const result = await graph.invoke(
        { messages: [new HumanMessage(input)] },
        config
      );

      for (const message of result.messages.slice(previousCount)) {
        if (message.type === "tool") {
          console.log(
            `[Tool] ${message.name}: ${String(message.content).split("\n")[0]}`
          );
        }
      }

      const lastMessage = result.messages.at(-1);
      console.log(`[Assistant] ${lastMessage?.content ?? ""}`);
    } catch (error) {
      console.error(`[Error] ${error.message}`);
    }
  }
}
