export const PROJECT_TYPES = [
  { value: "web", label: "Web application" },
  { value: "desktop", label: "Desktop application" },
  { value: "mobile", label: "Mobile application" },
  { value: "python", label: "Python project" },
  { value: "api", label: "API / backend" },
  { value: "library", label: "Library / package" },
];

export const PROJECT_STATUS = [
  { value: "active", label: "Active", color: "sky" },
  { value: "planning", label: "Planning", color: "gold" },
  { value: "paused", label: "Paused", color: "gray" },
  { value: "shipped", label: "Shipped", color: "green" },
];

export const CHAT_MODES = [
  { value: "build", label: "Build", hint: "Generate code, structures and features" },
  { value: "explain", label: "Explain", hint: "Walk through code and architecture" },
  { value: "debug", label: "Debug", hint: "Find the error and return corrected code" },
  { value: "improve", label: "Improve", hint: "Analyse and suggest improvements" },
];

export const NOTE_KINDS = [
  { value: "feature", label: "Feature" },
  { value: "fix", label: "Fix" },
  { value: "refactor", label: "Refactor" },
  { value: "decision", label: "Decision" },
  { value: "milestone", label: "Milestone" },
];

export const LANGUAGES = [
  "javascript",
  "typescript",
  "python",
  "html",
  "css",
  "json",
  "sql",
  "bash",
  "markdown",
  "other",
];

export const MESH_NODES = [
  {
    id: "builder",
    name: "MITROX BUILDER",
    role: "Development engine",
    status: "online",
    detail: "Code generation, debugging and project scaffolding",
  },
  {
    id: "intelligence",
    name: "MITROX INTELLIGENCE",
    role: "Analysis node",
    status: "standby",
    detail: "Deep code analysis, architecture review and research",
  },
  {
    id: "coordinator",
    name: "MITROX COORDINATOR",
    role: "Central orchestrator",
    status: "standby",
    detail: "Routes work between MITROX assistants",
  },
];

const EXTENSIONS = {
  js: "javascript",
  jsx: "javascript",
  mjs: "javascript",
  ts: "typescript",
  tsx: "typescript",
  py: "python",
  html: "html",
  htm: "html",
  css: "css",
  scss: "css",
  json: "json",
  jsonc: "json",
  sql: "sql",
  sh: "bash",
  bash: "bash",
  md: "markdown",
  txt: "other",
};

export function languageFromPath(path = "") {
  const ext = path.split(".").pop()?.toLowerCase() ?? "";
  return EXTENSIONS[ext] ?? "other";
}

export function projectTypeLabel(value) {
  return PROJECT_TYPES.find((t) => t.value === value)?.label ?? "Project";
}

export function statusMeta(value) {
  return PROJECT_STATUS.find((s) => s.value === value) ?? PROJECT_STATUS[0];
}

export function initials(name = "") {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "MX";
}