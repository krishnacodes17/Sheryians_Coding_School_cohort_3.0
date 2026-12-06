
import "dotenv/config";
import { groq } from "@ai-sdk/groq";
import { ToolLoopAgent, tool, stepCountIs } from "ai";
import { z } from "zod";
import readline from "node:readline/promises";
import { stdin, stdout } from "node:process";

// TOOL 1: Subject ke topics return karna
const getStudyTopics = tool({
  description:
    "Get the main study topics for a subject. Use this before creating a study plan.",

  inputSchema: z.object({
    subject: z.string().describe("Subject name"),
  }),

  execute: async ({ subject }) => {
    console.log("\nTool 1 called: getStudyTopics");

    const topicsDatabase = {
      javascript: [
        "Variables and Data Types",
        "Functions",
        "Arrays and Objects",
        "Promises and Async/Await",
        "DOM and Events",
      ],
      react: [
        "Components and JSX",
        "Props and State",
        "Hooks",
        "React Router",
        "API Integration",
      ],
      nodejs: [
        "Node.js Fundamentals",
        "Express.js",
        "REST APIs",
        "MongoDB",
        "Authentication",
      ],
    };

    const topics =
      topicsDatabase[subject.trim().toLowerCase()];

    if (!topics) {
      return {
        success: false,
        message:
          "Subject not found. Try JavaScript, React, or Node.js.",
      };
    }

    return {
      success: true,
      subject,
      topics,
    };
  },
});

// TOOL 2: Topics ke basis par study plan banana
const createStudyPlan = tool({
  description:
    "Create a study plan using the topics returned by getStudyTopics. Call this after getting the topics.",

  inputSchema: z.object({
    subject: z.string(),
    topics: z.array(z.string()),
    availableHours: z.number().min(1).max(12),
  }),

  execute: async ({ subject, topics, availableHours }) => {
    console.log("\nTool 2 called: createStudyPlan");

    const hoursPerTopic = Math.floor(
      (availableHours * 60) / topics.length
    );

    const schedule = topics.map((topic, index) => ({
      day: index + 1,
      topic,
      minutes: hoursPerTopic,
    }));

    return {
      subject,
      totalHours: availableHours,
      schedule,
    };
  },
});

// TOOL 3: Plan ke basis par study advice dena
const getStudyAdvice = tool({
  description:
    "Give practical revision and practice advice based on the study plan. Use after createStudyPlan.",

  inputSchema: z.object({
    subject: z.string(),
    totalHours: z.number(),
    topicCount: z.number(),
  }),

  execute: async ({ subject, totalHours, topicCount }) => {
    console.log("\nTool 3 called: getStudyAdvice");

    return {
      subject,
      advice: [
        "Har topic ke baad khud practice questions solve karo.",
        "Study session ke end mein 10 minutes revision karo.",
        "Jo topic difficult lage, uske liye extra time rakho.",
      ],
      reminder:
        `Tumhare paas ${totalHours} hours aur ${topicCount} topics hain. Breaks ke liye bhi time rakho.`,
    };
  },
});

// AGENT
const studyAgent = new ToolLoopAgent({
  model: groq("openai/gpt-oss-20b"),

  instructions: `
    You are StudyBuddy, a helpful study planning agent.

    When a user requests a study plan:
    1. Call getStudyTopics to retrieve the subject topics.
    2. If successful, call createStudyPlan using those topics
       and the user's available hours.
    3. Call getStudyAdvice using the study plan information.
    4. Summarize the plan and advice clearly.
    5. if user ask any subject which is not abhilable  in our system  that time you made plan accourding to you 
    6. 

    Do not invent tool results.
    If a tool reports failure, explain the problem to the user.
    Ask for missing information if necessary.
  `,

  tools: {
    getStudyTopics,
    createStudyPlan,
    getStudyAdvice,
  },

  stopWhen: stepCountIs(6),
});

// TERMINAL CHAT
const rl = readline.createInterface({
  input: stdin,
  output: stdout,
});

async function main() {
  const memory = [];

  try {
    while (true) {
      const question = await rl.question(
        "\nAsk StudyBuddy (type exit to quit): "
      );

      if (question.trim().toLowerCase() === "exit") {
        break;
      }

      memory.push({
        role: "user",
        content: question,
      });

      try {
        const result = await studyAgent.generate({
          messages: memory,
        });

        console.log("\nStudyBuddy:", result.text);

        memory.push({
          role: "assistant",
          content: result.text,
        });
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
