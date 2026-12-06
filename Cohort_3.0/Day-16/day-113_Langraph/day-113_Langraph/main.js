import initGraph from "./src/graph/graph.js";
import {
  getApiKey,
  getSettingsFile,
  saveApiKey,
  verifyApiKey,
} from "./utils/file.utils.js";
import rl from "./utils/readline.js";

const EXIT_COMMANDS = new Set(["exit", "quit", "q"]);
const TRANSIENT_CODES = new Set(["RATE_LIMITED", "NETWORK", "API_ERROR"]);

function isExit(value) {
  return EXIT_COMMANDS.has(value.trim().toLowerCase());
}

function isYes(value) {
  return ["yes", "y"].includes(value.trim().toLowerCase());
}

async function askForApiKey() {
  const answer = await rl.question(
    "Enter your Groq API key (or 'exit' to quit): "
  );

  if (isExit(answer)) {
    return null;
  }

  return answer.trim();
}

async function setupApiKey() {
  await getSettingsFile();

  let result = await getApiKey();

  while (!result.valid) {
    console.log(`Error: ${result.error}`);

    if (TRANSIENT_CODES.has(result.code) && result.apikey) {
      const answer = await rl.question(
        "Retry with the same key? (yes/no/exit): "
      );

      if (isExit(answer)) {
        return null;
      }

      if (isYes(answer)) {
        result = await verifyApiKey(result.apikey);
        continue;
      }
    }

    const apikey = await askForApiKey();

    if (apikey === null) {
      return null;
    }

    if (!apikey) {
      console.log("API key cannot be empty.");
      continue;
    }

    result = await verifyApiKey(apikey);

    if (result.valid) {
      await saveApiKey(apikey);
    }
  }

  return result.apikey;
}

async function main() {
  try {
    const apikey = await setupApiKey();

    if (!apikey) {
      console.log("Exiting. No valid API key configured.");
      return;
    }

    console.log("API key verified successfully.");

    await initGraph(apikey);
  } catch (error) {
    console.error("Something went wrong:", error.message);
  } finally {
    rl.close();
  }
}

export default main;
