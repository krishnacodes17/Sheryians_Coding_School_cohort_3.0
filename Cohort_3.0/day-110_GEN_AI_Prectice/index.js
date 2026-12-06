import "dotenv/config";
import { groq } from "@ai-sdk/groq";
import { generateText } from "ai";
// const readline = require("node:readline");
import readline from "node:readline";

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

async function main() {
  rl.question("enter your question : ", async (inputFromUser) => {
    if (inputFromUser.trim().toLowerCase() === "exit") {
      console.log("Bye! See you later.");
      rl.close();
      return;
    }

    const { text } = await generateText({
      model: groq("openai/gpt-oss-20b"),
      prompt: inputFromUser,
    });

    console.log("Ai Response : ", text);

    main();
  });
}

main().catch(console.error);
