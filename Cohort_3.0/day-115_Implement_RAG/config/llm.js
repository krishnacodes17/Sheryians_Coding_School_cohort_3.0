
import "dotenv/config";

import { groq } from "@ai-sdk/groq";
import { google } from "@ai-sdk/google";

const provider = process.env.LLM_PROVIDER || "groq";
const modelName = process.env.LLM_MODEL;

let model;

switch (provider) {
    case "groq":
        model = groq("openai/gpt-oss-120b");
        break;

    case "google":
        model = google(modelName || "gemini-3.1-pro-preview");
        break;

    default:
        throw new Error(`Unsupported AI provider: ${provider}`);
}

export { model };
