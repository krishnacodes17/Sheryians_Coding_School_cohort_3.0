import fs from "node:fs/promises";
import axios from "axios";

import { CONFIG_DIR, GROQ_MODELS_URL, SETTINGS_FILE } from "./constants.js";

function emptySettings() {
  return JSON.stringify({}, null, 2);
}

export async function getSettingsFile() {
  await fs.mkdir(CONFIG_DIR, { recursive: true });

  try {
    const content = await fs.readFile(SETTINGS_FILE, "utf-8");
    const parsed = JSON.parse(content);

    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new SyntaxError("setting.json must contain a JSON object");
    }

    return parsed;
  } catch (error) {
    if (error.code === "ENOENT" || error instanceof SyntaxError) {
      await fs.writeFile(SETTINGS_FILE, emptySettings(), "utf-8");
      return {};
    }

    throw error;
  }
}

export async function saveApiKey(apikey) {
  const key = typeof apikey === "string" ? apikey.trim() : "";

  if (!key) {
    throw new Error("API key is required");
  }

  const settings = await getSettingsFile();

  await fs.writeFile(
    SETTINGS_FILE,
    JSON.stringify({ ...settings, apikey: key }, null, 2),
    "utf-8"
  );
}

export async function verifyApiKey(apikey) {
  const key = typeof apikey === "string" ? apikey.trim() : "";

  if (!key) {
    return {
      valid: false,
      apikey: null,
      code: "MISSING",
      error: "API key not found in setting file",
    };
  }

  try {
   let res =  await axios.get(GROQ_MODELS_URL, {
      headers: { Authorization: `Bearer ${key}` },
      timeout: 10000,
    });

    // console.log("api key response from api ", res);

    return { valid: true, apikey: key };
  } catch (error) {
    const status = error.response?.status;

    if (status === 401) {
      return {
        valid: false,
        apikey: key,
        code: "INVALID",
        error: "API key is invalid or has expired",
      };
    }

    if (status === 403) {
      return {
        valid: false,
        apikey: key,
        code: "FORBIDDEN",
        error: "API key does not have permission to use this API",
      };
    }

    if (status === 429) {
      return {
        valid: false,
        apikey: key,
        code: "RATE_LIMITED",
        error: "Rate limit or quota exceeded for this API key",
      };
    }

    if (error.response) {
      return {
        valid: false,
        apikey: key,
        code: "API_ERROR",
        error: `Groq API error (status ${status})`,
      };
    }

    return {
      valid: false,
      apikey: key,
      code: "NETWORK",
      error: "Unable to reach Groq API. Check your internet connection.",
    };
  }
}

export async function getApiKey() {
  const settings = await getSettingsFile();
  return verifyApiKey(settings.apikey);
}
