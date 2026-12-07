export const ASPECTS = [
  { value: "16:9", label: "16:9 · Landscape", width: 1280, height: 720 },
  { value: "9:16", label: "9:16 · Vertical", width: 720, height: 1280 },
];

export const FREE_TOOLS = [
  {
    name: "Kling AI",
    url: "https://klingai.com/",
    note: "Free daily credits · text-to-video",
  },
  {
    name: "Hailuo AI",
    url: "https://hailuoai.video/",
    note: "Free generation · cinematic motion",
  },
  {
    name: "CapCut",
    url: "https://www.capcut.com/",
    note: "Free editor · MP4 export",
  },
];

const STYLES = [
  "cinematic wide establishing shot, golden hour light, deep navy and gold palette",
  "slow dolly-in, soft volumetric light, luxury interior, subtle film grain",
  "aerial drone shot over a modern skyline at dusk, warm highlights",
  "macro detail shot, shallow depth of field, dramatic side light",
  "tracking shot through a corridor of light, cool teal shadows",
  "hero close-up portrait, rim light, cinematic contrast",
];

export function sceneId() {
  return `scene-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function pollinationsUrl(prompt, { width = 1280, height = 720, seed = 1 } = {}) {
  const clean = String(prompt || "cinematic MITROX scene")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 400);
  return `https://image.pollinations.ai/prompt/${encodeURIComponent(clean)}?width=${width}&height=${height}&seed=${seed}&nologo=true&model=flux`;
}

export function buildScenesFromIdea(idea, max = 6) {
  const text = String(idea || "")
    .replace(/\s+/g, " ")
    .trim();
  const sentences = text
    .split(/(?<=[.!?…])\s+/)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.length > 3);
  const parts = sentences.length
    ? sentences.slice(0, max)
    : ["MITROX DEKTRON studio — a cinematic opening scene in deep navy and gold"];

  return parts.map((sentence, index) => ({
    id: sceneId(),
    imagePrompt: `${sentence} — ${STYLES[index % STYLES.length]}`,
    subtitle: sentence.length > 160 ? `${sentence.slice(0, 157)}…` : sentence,
    seconds: Math.min(9, Math.max(3, Math.round(sentence.split(" ").length / 2.6) || 5)),
  }));
}

export function composeVideoPrompt(idea, scenes, aspect = "16:9") {
  const shots = scenes
    .map((scene, index) => `${index + 1}. ${scene.imagePrompt || "cinematic scene"}`)
    .join("\n");
  return [
    "Create a cinematic short film.",
    "",
    `CONCEPT: ${idea || "MITROX DEKTRON — premium AI studio"}`,
    "",
    "SHOT LIST:",
    shots,
    "",
    "STYLE: luxury corporate film, deep navy (#06121E) and gold (#D4AF37) palette, slow camera moves, shallow depth of field, subtle film grain, no on-screen text.",
    "AUDIO: a real human voice narrates over the footage; keep every cut on the narration beats.",
    `FORMAT: ${aspect}, 4-8 seconds per shot.`,
  ].join("\n");
}

export function planDuration(scenes = []) {
  return scenes.reduce((sum, scene) => sum + (Number(scene.seconds) || 0), 0);
}

export function formatTime(seconds = 0) {
  const total = Math.max(0, Math.round(seconds));
  const minutes = Math.floor(total / 60);
  const rest = total % 60;
  return `${minutes}:${String(rest).padStart(2, "0")}`;
}

export function wrapLines(ctx, text, maxWidth, maxLines = 3) {
  const words = String(text ?? "")
    .split(/\s+/)
    .filter(Boolean);
  const lines = [];
  let line = "";
  words.forEach((word) => {
    const candidate = line ? `${line} ${word}` : word;
    if (ctx.measureText(candidate).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  });
  if (line) lines.push(line);
  return lines.slice(0, maxLines);
}

export function pickRecorderMime() {
  if (typeof window === "undefined" || typeof window.MediaRecorder === "undefined") return "video/webm";
  const candidates = [
    "video/webm;codecs=vp9,opus",
    "video/webm;codecs=vp8,opus",
    "video/webm",
    "video/mp4",
  ];
  return candidates.find((type) => window.MediaRecorder.isTypeSupported(type)) ?? "video/webm";
}