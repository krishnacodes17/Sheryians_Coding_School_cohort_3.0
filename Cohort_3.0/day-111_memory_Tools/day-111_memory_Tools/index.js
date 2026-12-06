import "dotenv/config";
import { groq } from "@ai-sdk/groq";
import { generateText, tool, stepCountIs } from "ai";
import { z } from "zod";
import readline from "node:readline/promises";
import { stdin, stdout } from "node:process";

const rl = readline.createInterface({
  input: stdin,
  output: stdout,
});

// 1. Define our custom tool
const calculatorTool = tool({
  description: "Use this tool to perform accurate arithmetic calculations.",

  // 2. Define the required inputs
  inputSchema: z.object({
    a: z.number().describe("The first number"),
    b: z.number().describe("The second number"),
    operation: z
      .enum(["add", "subtract", "multiply", "divide"])
      .describe("The arithmetic operation to perform"),
  }),

  // 3. Execute the actual JavaScript function
  execute: async ({ a, b, operation }) => {
    console.log(`\nCalculator tool called: ${a} ${operation} ${b}`);

    switch (operation) {
      case "add":
        return { result: a + b };

      case "subtract":
        return { result: a - b };

      case "multiply":
        return { result: a * b };

      case "divide":
        if (b === 0) {
          return { error: "Cannot divide by zero." };
        }
        return { result: a / b };
    }
  },
});

async function main() {
  let memory = [];
  try {
    while (true) {
      const inputFromUser = await rl.question(
        "\nEnter your question (type exit to quit): ",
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
        const { text, steps } = await generateText({
          model: groq("openai/gpt-oss-20b"),
          system: `
    You are a helpful AI assistant. your name is jumboAI
    Your job is to help people solve their problems.
    Answer in simple language.
    If calculations are required, use the calculator tool.
    If you don't know something, be honest.
  `,

          tools: {
            calculator: calculatorTool,
          },

          // Allow the model to continue after receiving tool results
          stopWhen: stepCountIs(5),

          prompt: memory,
        });

        memory.push({
          role: "assistant",
          content: text,
        });
        console.log("\nAI Response:", text);

        // Show tool activity for learning/debugging
        for (const step of steps) {
          for (const call of step.toolCalls) {
            console.log("Tool selected:", call.toolName);
          }
        }
      } catch (error) {
        console.error("AI Error:", error.message);
      }
    }
  } finally {
    rl.close();
  }
}

main().catch(console.error);
