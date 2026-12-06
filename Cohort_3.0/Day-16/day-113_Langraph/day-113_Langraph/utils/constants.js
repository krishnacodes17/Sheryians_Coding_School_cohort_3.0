import os from "node:os";
import path from "node:path";

export const HOME_DIR = os.homedir();
export const CONFIG_DIR = path.join(HOME_DIR, ".beta");
export const SETTINGS_FILE = path.join(CONFIG_DIR, "setting.json");

export const GROQ_MODELS_URL = "https://api.groq.com/openai/v1/models";
export const GROQ_MODEL = process.env.GROQ_MODEL || "openai/gpt-oss-20b";
export const WORKSPACE_DIR = process.env.AGENT_WORKSPACE || process.cwd();
