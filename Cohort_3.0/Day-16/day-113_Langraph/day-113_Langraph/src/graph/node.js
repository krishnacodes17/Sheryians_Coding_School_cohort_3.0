import { SystemMessage } from "@langchain/core/messages";
import { ChatGroq } from "@langchain/groq";

import { GROQ_MODEL, WORKSPACE_DIR } from "../../utils/constants.js";
import { fileTools } from "../tools/file.tools.js";

const SYSTEM_PROMPT = `You are a coding assistant running in a CLI.
Workspace root: ${WORKSPACE_DIR}

Available tools: create_file, read_file, write_file, list_files.

Rules:
- When the user asks to create a file, make a file, or write code, CALL the create_file tool with the complete code in "content". Do not only describe or paste the code in chat.
- Use list_files / read_file to inspect before changing an existing file.
- Use write_file to replace a file, or write_file with append=true to add content.
- Use relative paths from the workspace root. Never use absolute paths or "../".
- After a tool call, confirm briefly what you did.
- Keep replies short.`;

export async function LLMNode(state, config) {
  const apikey = config?.configurable?.apikey;

  if (!apikey) {
    throw new Error("No API key configured for the chat model");
  }

  const baseModel =
    config?.configurable?.model ??
    new ChatGroq({
      apiKey: apikey,
      model: GROQ_MODEL,
      temperature: 0.7,
    });

  const model = baseModel.bindTools ? baseModel.bindTools(fileTools) : baseModel;

  const messages =
    state.messages[0] instanceof SystemMessage
      ? state.messages
      : [new SystemMessage(SYSTEM_PROMPT), ...state.messages];

  const response = await model.invoke(messages);

  return { messages: [response] };
}
