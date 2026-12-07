import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { assistantById } from "@/lib/assistants";

const IDENTITY = `You are MITROX BUILDER, the AI software development assistant of the MITROX ecosystem.
You write, generate, explain and debug code for web, desktop and mobile applications in JavaScript, TypeScript, Python, HTML, CSS, SQL and related languages.
You design user interfaces and application architecture, create complete project structures and files, find errors and return corrected code.
Be concrete and technical. Keep prose short, put code in fenced blocks and name the file path above each block.
Work only inside the project you are given and never mix in another project's files.`;

const MODES = {
  build: "Mode: BUILD. Produce the code, files and structure needed to complete the request. Return complete, runnable files.",
  explain:
    "Mode: EXPLAIN. Walk through the code or architecture step by step: what it does, why it is structured that way, and what to watch out for.",
  debug:
    "Mode: DEBUG. Identify the root cause of the problem first, then return the corrected code for every file you change.",
  improve:
    "Mode: IMPROVE. Analyse the code, name the concrete weaknesses (structure, performance, security, accessibility), then return improved code.",
};

const projectSchema = z
  .object({
    name: z.string().max(120),
    app_type: z.string().max(40).optional(),
    stack: z.array(z.string().max(40)).max(12).optional(),
    description: z.string().max(2000).optional(),
  })
  .nullish();

const fileSchema = z.object({
  path: z.string().max(200),
  language: z.string().max(30),
  content: z.string().max(4000),
});

function projectContext(project, files = []) {
  const blocks = [];
  if (project) {
    blocks.push(
      `PROJECT: ${project.name}\nTYPE: ${project.app_type ?? "unspecified"}\nSTACK: ${(project.stack ?? []).join(", ") || "unspecified"}\nDESCRIPTION: ${project.description || "not provided"}`,
    );
  }
  if (files.length) {
    blocks.push(
      `PROJECT FILES (current state):\n${files
        .map((file) => `--- ${file.path} (${file.language}) ---\n${file.content}`)
        .join("\n\n")}`,
    );
  }
  return blocks.join("\n\n");
}

export const mitroxChat = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      messages: z
        .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(50000) }))
        .min(1)
        .max(16),
      mode: z.enum(["build", "explain", "debug", "improve"]),
      assistant: z.string().max(40).optional(),
      project: projectSchema,
      files: z.array(fileSchema).max(4).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const assistant = assistantById(data.assistant);
    const conversation = data.messages
      .map((message) => `${message.role === "user" ? "USER" : assistant.name.toUpperCase()}: ${message.content}`)
      .join("\n\n");

    const prompt = [
      assistant.prompt,
      assistant.id === "architect" ? MODES[data.mode] : "",
      assistant.id === "architect" ? projectContext(data.project, data.files ?? []) : "",
      `CONVERSATION:\n${conversation}`,
      "Answer the latest user message.",
    ]
      .filter(Boolean)
      .join("\n\n");

    const reply = await context.getBase44().asServiceRole.integrations.Core.InvokeLLM({ prompt });
    return { reply: typeof reply === "string" ? reply : String(reply?.text ?? ""), assistant: assistant.id };
  });

export const mitroxCodeAssist = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      code: z.string().min(1).max(12000),
      language: z.string().max(30),
      path: z.string().max(200).optional(),
      task: z.enum(["explain", "fix", "improve"]),
      project: projectSchema,
    }),
  )
  .handler(async ({ data, context }) => {
    const taskInstruction = {
      explain: "Explain what this file does, its structure and how it fits the project.",
      fix: "Find the errors in this file and return the fully corrected version.",
      improve: "Improve this file and return the improved full version.",
    }[data.task];

    const prompt = [
      IDENTITY,
      projectContext(data.project),
      `TASK: ${taskInstruction}`,
      `FILE: ${data.path ?? "untitled"} (${data.language})\n\`\`\`${data.language}\n${data.code}\n\`\`\``,
      "Return JSON with a short summary (max 120 words, plain text, no markdown) and the complete code for the file. For an explanation task, return the original code unchanged.",
    ].join("\n\n");

    const result = await context.getBase44().asServiceRole.integrations.Core.InvokeLLM({
      prompt,
      response_json_schema: {
        type: "object",
        properties: {
          summary: { type: "string" },
          code: { type: "string" },
        },
        required: ["summary", "code"],
      },
    });

    return {
      summary: String(result?.summary ?? ""),
      code: typeof result?.code === "string" ? result.code : data.code,
    };
  });

export const mitroxScaffold = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      name: z.string().min(1).max(120),
      app_type: z.enum(["web", "desktop", "mobile", "python", "api", "library"]),
      description: z.string().max(2000),
      stack: z.array(z.string().max(40)).max(12).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const prompt = [
      IDENTITY,
      `Create a starter structure for a ${data.app_type} project called "${data.name}".`,
      `Description: ${data.description || "not provided"}`,
      `Stack: ${(data.stack ?? []).join(", ") || "choose an appropriate stack"}`,
      "Return at most 6 files that make a coherent starting point. Each file must be complete and self-consistent, under 120 lines. Use realistic relative paths.",
      "Also return a one-paragraph summary of the architecture for the development history.",
    ].join("\n\n");

    const result = await context.getBase44().asServiceRole.integrations.Core.InvokeLLM({
      prompt,
      response_json_schema: {
        type: "object",
        properties: {
          summary: { type: "string" },
          files: {
            type: "array",
            items: {
              type: "object",
              properties: {
                path: { type: "string" },
                language: { type: "string" },
                content: { type: "string" },
              },
              required: ["path", "language", "content"],
            },
          },
        },
        required: ["summary", "files"],
      },
    });

    const files = (Array.isArray(result?.files) ? result.files : [])
      .slice(0, 6)
      .map((file) => ({
        path: String(file?.path ?? "file.txt").slice(0, 200),
        language: String(file?.language ?? "other").slice(0, 30),
        content: String(file?.content ?? "").slice(0, 20000),
      }));

    return { summary: String(result?.summary ?? ""), files };
  });