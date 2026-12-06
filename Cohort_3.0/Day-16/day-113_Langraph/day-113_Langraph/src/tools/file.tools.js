import fs from "node:fs/promises";
import path from "node:path";

import { tool } from "@langchain/core/tools";
import z from "zod";

import { WORKSPACE_DIR } from "../../utils/constants.js";

const pathSchema = z
  .string()
  .min(1)
  .describe("Relative path from the workspace root, for example src/app.js");

function resolvePath(input) {
  const full = path.resolve(WORKSPACE_DIR, input.trim());

  if (full !== WORKSPACE_DIR && !full.startsWith(WORKSPACE_DIR + path.sep)) {
    throw new Error("path must stay inside the workspace");
  }

  return full;
}

function errorMessage(action, filePath, error) {
  return `${action} ${filePath}: ${error.message}`;
}

export const createFileTool = tool(
  async ({ path: filePath, content }) => {
    try {
      const full = resolvePath(filePath);
      await fs.mkdir(path.dirname(full), { recursive: true });
      await fs.writeFile(full, content, { encoding: "utf-8", flag: "wx" });
      return `Created ${filePath} (${content.length} characters)`;
    } catch (error) {
      if (error.code === "EEXIST") {
        return `File already exists: ${filePath}. Use write_file to update it.`;
      }
      return errorMessage("Could not create", filePath, error);
    }
  },
  {
    name: "create_file",
    description:
      "Create a new file with the given code/content. Use this when asked to create a file or write code into a new file. Fails if the file already exists.",
    schema: z.object({
      path: pathSchema,
      content: z.string().default("").describe("Full file content to write"),
    }),
  }
);

export const readFileTool = tool(
  async ({ path: filePath }) => {
    try {
      const content = await fs.readFile(resolvePath(filePath), "utf-8");
      return `Contents of ${filePath}:\n${content}`;
    } catch (error) {
      if (error.code === "ENOENT") {
        return `File not found: ${filePath}`;
      }
      if (error.code === "EISDIR") {
        return `${filePath} is a directory. Use list_files instead.`;
      }
      return errorMessage("Could not read", filePath, error);
    }
  },
  {
    name: "read_file",
    description: "Read and return the full contents of a file.",
    schema: z.object({ path: pathSchema }),
  }
);

export const writeFileTool = tool(
  async ({ path: filePath, content, append }) => {
    try {
      const full = resolvePath(filePath);
      await fs.mkdir(path.dirname(full), { recursive: true });

      if (append) {
        await fs.appendFile(full, content, "utf-8");
      } else {
        await fs.writeFile(full, content, "utf-8");
      }

      return `${append ? "Appended to" : "Updated"} ${filePath}`;
    } catch (error) {
      return errorMessage("Could not write", filePath, error);
    }
  },
  {
    name: "write_file",
    description:
      "Write content into a file, replacing it. Set append=true to add content at the end instead of replacing.",
    schema: z.object({
      path: pathSchema,
      content: z.string().describe("Full content to write or append"),
      append: z
        .boolean()
        .default(false)
        .describe("true = add at the end, false = replace the file"),
    }),
  }
);

export const listFilesTool = tool(
  async ({ path: dir }) => {
    try {
      const entries = await fs.readdir(resolvePath(dir), {
        withFileTypes: true,
      });

      const names = entries.map((entry) =>
        entry.isDirectory() ? `${entry.name}/` : entry.name
      );

      return names.length ? names.join("\n") : "(empty directory)";
    } catch (error) {
      return errorMessage("Could not list", dir, error);
    }
  },
  {
    name: "list_files",
    description: "List files and folders in a directory of the workspace.",
    schema: z.object({
      path: z
        .string()
        .default(".")
        .describe("Directory path, use '.' for the workspace root"),
    }),
  }
);

export const fileTools = [
  createFileTool,
  readFileTool,
  writeFileTool,
  listFilesTool,
];
