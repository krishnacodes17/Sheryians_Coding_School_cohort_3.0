
import "dotenv/config";
import { groq } from "@ai-sdk/groq";
import { ToolLoopAgent, stepCountIs } from "ai";
import readline from "node:readline/promises";
import { stdin, stdout } from "node:process";

// Apna existing calculatorTool yahan rakho

const jumboAgent = new ToolLoopAgent({
  model: groq("openai/gpt-oss-20b"),

  instructions: `
    You are jumboAI, a helpful AI assistant.
    Help people solve their problems.
    Use the calculator tool for mathematical calculations.
    Explain answers in simple language.
    If you don't know something, be honest.
  `,

  tools: {
    calculator: calculatorTool,
  },

  stopWhen: stepCountIs(5),
});

const rl = readline.createInterface({
  input: stdin,
  output: stdout,
});

async function main() {
  const memory = [];

  try {
    while (true) {
      const inputFromUser = await rl.question(
        "\nEnter your question (type exit to quit): "
      );

      if (inputFromUser.trim().toLowerCase() === "exit") {
        console.log("Bye! See you later.");
        break;
      }

      memory.push({
        role: "user",
        content: inputFromUser,
      });

      try {
        const result = await jumboAgent.generate({
          messages: memory,
        });

        console.log("\nAI Response:", result.text);

        memory.push({
          role: "assistant",
          content: result.text,
        });

        // Agent ne kaunse steps perform kiye?
        for (const step of result.steps) {
          for (const call of step.toolCalls) {
            console.log("Tool selected:", call.toolName);
          }
        }
      } catch (error) {
        memory.pop();
        console.error("AI Error:", error.message);
      }
    }
  } finally {
    rl.close();
  }
}

main().catch(console.error);
