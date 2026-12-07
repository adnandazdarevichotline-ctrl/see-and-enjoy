import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Download, ImagePlus, Loader2, Pause, Play, Video } from "lucide-react";
import {
  ASPECTS,
  formatTime,
  pickRecorderMime,
  planDuration,
  pollinationsUrl,
  wrapLines,
} from "@/lib/videoStudio";
import { cn } from "@/lib/utils";

const CROSSFADE = 0.7;
const MAX_SCENES = 8;
const FREE_WAIT = 46;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function sceneKey(scene, seed) {
  return `${scene.id}|${seed}|${scene.imagePrompt}`;
}

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Image could not be decoded."));
    image.src = url;
  });
}

function drawKenBurns(ctx, image, width, height, scene, progress) {
  const iw = image.naturalWidth || image.width;
  const ih = image.naturalHeight || image.height;
  if (!iw || !ih) return;
  const base = Math.max(width / iw, height / ih);
  const scale = base * (1.06 + 0.1 * progress);
  const w = iw * scale;
  const h = ih * scale;
  const direction = scene.id.charCodeAt(scene.id.length - 1) % 2 === 0 ? 1 : -1;
  const x = (width - w) / 2 + (progress - 0.5) * width * 0.04 * direction;
  const y = (height - h) / 2;
  ctx.drawImage(image, x, y, w, h);
}

function drawFallback(ctx, width, height, scene) {
  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, "#06121E");
  gradient.addColorStop(0.55, "#0A1826");
  gradient.addColorStop(1, "#123048");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
  ctx.save();
  ctx.fillStyle = "rgba(212,175,55,0.1)";
  ctx.beginPath();
  ctx.arc(width * 0.78, height * 0.28, width * 0.16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.72)";
  ctx.font = `500 ${Math.round(width / 46)}px Inter, system-ui, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const lines = wrapLines(ctx, scene.imagePrompt || "Scene image not generated yet", width * 0.7, 3);
  lines.forEach((line, index) => {
    ctx.fillText(line, width / 2, height * 0.42 + index * (width / 34));
  });
  ctx.restore();
}

function drawSubtitle(ctx, text, width, height, opacity) {
  const content = String(text ?? "").trim();
  if (!content) return;
  const fontSize = Math.round(width / 34);
  ctx.save();
  ctx.font = `600 ${fontSize}px Inter, system-ui, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const lines = wrapLines(ctx, content, width * 0.82, 3);
  const lineHeight = fontSize * 1.35;
  const blockHeight = lines.length * lineHeight;
  const bottom = height - Math.round(height * 0.075);
  const top = bottom - blockHeight;
  const gradient = ctx.createLinearGradient(0, top - fontSize, 0, bottom + fontSize * 0.6);
  gradient.addColorStop(0, "rgba(6,18,30,0)");
  gradient.addColorStop(0.35, "rgba(6,18,30,0.72)");
  gradient.addColorStop(1, "rgba(6,18,30,0.9)");
  ctx.globalAlpha = opacity;
  ctx.fillStyle = gradient;
  ctx.fillRect(0, top - fontSize, width, blockHeight + fontSize * 1.6);
  ctx.fillStyle = "#D4AF37";
  ctx.fillRect(width / 2 - fontSize * 1.2, top - fontSize * 0.7, fontSize * 2.4, Math.max(2, fontSize * 0.08));
  ctx.fillStyle = "#F6F3EA";
  ctx.shadowColor = "rgba(0,0,0,0.65)";
  ctx.shadowBlur = fontSize * 0.5;
  lines.forEach((line, index) => {
    ctx.fillText(line, width / 2, top + lineHeight * index + lineHeight / 2);
  });
  ctx.restore();
}

function drawBrand(ctx, width, height) {
  ctx.save();
  ctx.font = `600 ${Math.round(width / 62)}px "JetBrains Mono", monospace`;
  ctx.fillStyle = "rgba(212,175,55,0.85)";
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillText("MITROX DEKTRON", width * 0.035, height * 0.04);
  ctx.restore();
}

export default function VideoPreview({ scenes, audioUrl, aspect = "16:9", seed = 4242 }) {
  const size = ASPECTS.find((item) => item.value === aspect) ?? ASPECTS[0];
  const canvasRef = useRef(null);
  const audioRef = useRef(null);
  const imagesRef = useRef(new Map());
  const rafRef = useRef(0);
  const startedAtRef = useRef(0);
  const playingRef = useRef(false);
  const audioCtxRef = useRef(null);
  const sourceRef = useRef(null);
  const cancelRef = useRef(false);

  const [readyCount, setReadyCount] = useState(0);
  const [generating, setGenerating] = useState(false);
  const [status, setStatus] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [exporting, setExporting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [audioDuration, setAudioDuration] = useState(0);

  const planned = useMemo(() => planDuration(scenes), [scenes]);
  const total = audioDuration || planned || 0;

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !audioUrl) {
      setAudioDuration(0);
      return;
    }
    const onMeta = () => setAudioDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
    audio.addEventListener("loadedmetadata", onMeta);
    return () => audio.removeEventListener("loadedmetadata", onMeta);
  }, [audioUrl]);

  useEffect(() => {
    const count = scenes.filter((scene) => imagesRef.current.has(sceneKey(scene, seed))).length;
    setReadyCount(count);
  }, [scenes, seed]);

  const sceneAt = useCallback(
    (time) => {
      if (!scenes.length) return null;
      const scale = total && planned ? total / planned : 1;
      let acc = 0;
      for (let index = 0; index < scenes.length; index += 1) {
        const duration = (Number(scenes[index].seconds) || 0) * scale;
        if (time < acc + duration || index === scenes.length - 1) {
          return {
            index,
            local: Math.max(0, time - acc),
            progress: duration ? Math.min(1, Math.max(0, (time - acc) / duration)) : 0,
          };
        }
        acc += duration;
      }
      return null;
    },
    [scenes, planned, total],
  );

  const draw = useCallback(
    (time) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      const { width, height } = size;
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = "#06121E";
      ctx.fillRect(0, 0, width, height);

      const info = sceneAt(time);
      if (!info) {
        drawBrand(ctx, width, height);
        return;
      }
      const scene = scenes[info.index];
      const previous = info.index > 0 ? scenes[info.index - 1] : null;
      const previousImage = previous ? imagesRef.current.get(sceneKey(previous, seed)) : null;
      const image = imagesRef.current.get(sceneKey(scene, seed));

      if (previousImage) drawKenBurns(ctx, previousImage, width, height, previous, 1);
      const fade = info.local < CROSSFADE ? info.local / CROSSFADE : 1;
      ctx.globalAlpha = previousImage ? fade : 1;
      if (image) drawKenBurns(ctx, image, width, height, scene, info.progress);
      else drawFallback(ctx, width, height, scene);
      ctx.globalAlpha = 1;

      drawSubtitle(ctx, scene.subtitle, width, height, Math.min(1, info.local / 0.4));
      drawBrand(ctx, width, height);
    },
    [sceneAt, scenes, seed, size],
  );

  const stopLoop = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    playingRef.current = false;
    setPlaying(false);
  }, []);

  const readTime = useCallback(() => {
    const audio = audioRef.current;
    if (audioUrl && audio) {
      if (audio.ended) return total || audio.duration || 0;
      if (!audio.paused) return audio.currentTime;
    }
    return (performance.now() - startedAtRef.current) / 1000;
  }, [audioUrl, total]);

  const tick = useCallback(() => {
    const audio = audioRef.current;
    const time = readTime();
    draw(time);
    setProgress(total ? Math.min(1, time / total) : 0);
    if (total && time >= total) {
      audio?.pause();
      stopLoop();
      setProgress(1);
      return;
    }
    rafRef.current = requestAnimationFrame(tick);
  }, [draw, readTime, stopLoop, total]);

  const play = useCallback(async () => {
    if (!scenes.length) return;
    setResult(null);
    const audio = audioRef.current;
    if (audio && audioUrl) {
      try {
        audio.currentTime = 0;
        await audio.play();
      } catch {
        /* autoplay blocked */
      }
    }
    startedAtRef.current = performance.now();
    playingRef.current = true;
    setPlaying(true);
    cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(tick);
  }, [audioUrl, scenes.length, tick]);

  const pause = useCallback(() => {
    audioRef.current?.pause();
    stopLoop();
  }, [stopLoop]);

  const seek = (event) => {
    const ratio = Number(event.target.value);
    const time = ratio * total;
    setProgress(ratio);
    const audio = audioRef.current;
    if (audio && audioUrl) audio.currentTime = Math.min(time, audio.duration || time);
    if (playing) startedAtRef.current = performance.now() - time * 1000;
    draw(time);
  };

  const generateImages = async () => {
    if (generating || !scenes.length) return;
    setError(null);
    cancelRef.current = false;
    setGenerating(true);
    const limit = Math.min(scenes.length, MAX_SCENES);
    try {
      for (let index = 0; index < limit; index += 1) {
        const scene = scenes[index];
        const key = sceneKey(scene, seed);
        if (imagesRef.current.has(key)) continue;
        let attempt = 0;
        let done = false;
        while (!done && attempt < 3 && !cancelRef.current) {
          setStatus({ scene: index + 1, total: limit, phase: "loading" });
          try {
            const response = await fetch(
              pollinationsUrl(scene.imagePrompt, {
                width: size.width,
                height: size.height,
                seed: seed + index,
              }),
              { mode: "cors" },
            );
            if (response.ok) {
              const blob = await response.blob();
              const objectUrl = URL.createObjectURL(blob);
              const image = await loadImage(objectUrl);
              URL.revokeObjectURL(objectUrl);
              imagesRef.current.set(key, image);
              setReadyCount((count) => count + 1);
              draw(0);
              done = true;
            } else {
              attempt += 1;
              let wait = FREE_WAIT;
              try {
                const payload = await response.json();
                const match = /retry after (\d+)/i.exec(payload?.error?.message ?? "");
                if (match) wait = Math.min(120, Number(match[1]) + 2);
              } catch {
                /* keep default wait */
              }
              for (let left = wait; left > 0 && !cancelRef.current; left -= 1) {
                setStatus({ scene: index + 1, total: limit, phase: "wait", wait: left });
                await sleep(1000);
              }
            }
          } catch {
            attempt += 1;
            await sleep(2000);
          }
        }
      }
    } finally {
      setGenerating(false);
      setStatus(null);
      draw(0);
    }
  };

  const stopGeneration = () => {
    cancelRef.current = true;
  };

  const startExport = async () => {
    if (!scenes.length || exporting) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    setError(null);
    setResult(null);
    setExporting(true);
    pause();
    const audio = audioRef.current;
    let destination = null;
    try {
      if (!canvas.captureStream) throw new Error("This browser cannot record the canvas.");
      const stream = canvas.captureStream(30);
      if (audio && audioUrl) {
        if (!audioCtxRef.current) {
          const AudioCtor = window.AudioContext || window.webkitAudioContext;
          audioCtxRef.current = new AudioCtor();
          sourceRef.current = audioCtxRef.current.createMediaElementSource(audio);
          sourceRef.current.connect(audioCtxRef.current.destination);
        }
        if (audioCtxRef.current.state === "suspended") await audioCtxRef.current.resume();
        destination = audioCtxRef.current.createMediaStreamDestination();
        sourceRef.current.connect(destination);
        destination.stream.getAudioTracks().forEach((track) => stream.addTrack(track));
      }
      const mime = pickRecorderMime();
      const recorder = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 6000000 });
      const chunks = [];
      recorder.ondataavailable = (event) => {
        if (event.data.size) chunks.push(event.data);
      };
      const stopped = new Promise((resolve) => {
        recorder.onstop = resolve;
      });
      recorder.start(250);
      if (audio && audioUrl) {
        audio.currentTime = 0;
        await audio.play();
      }
      startedAtRef.current = performance.now();
      await new Promise((resolve) => {
        const loop = () => {
          const time = readTime();
          draw(time);
          setProgress(total ? Math.min(1, time / total) : 0);
          if (!total || time >= total) {
            resolve();
            return;
          }
          requestAnimationFrame(loop);
        };
        requestAnimationFrame(loop);
      });
      recorder.stop();
      await stopped;
      audio?.pause();
      destination?.disconnect?.();
      const blob = new Blob(chunks, { type: mime.split(";")[0] });
      setResult({
        url: URL.createObjectURL(blob),
        ext: mime.includes("mp4") ? "mp4" : "webm",
        size: blob.size,
      });
      setProgress(1);
    } catch (err) {
      setError(err?.message || "Export failed in this browser.");
    } finally {
      setExporting(false);
      setPlaying(false);
      playingRef.current = false;
    }
  };

  useEffect(() => {
    if (!playingRef.current) draw(0);
  }, [draw, readyCount]);

  useEffect(
    () => () => {
      cancelAnimationFrame(rafRef.current);
      cancelRef.current = true;
      audioCtxRef.current?.close?.();
    },
    [],
  );

  const missing = Math.min(scenes.length, MAX_SCENES) - readyCount;

  return (
    <section className="panel p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold/80">03 · Cinematic render</p>
          <h2 className="mt-1 font-display text-sm font-semibold text-foreground">
            Voice-synced motion with subtitles
          </h2>
        </div>
        <span className="shrink-0 font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">
          {size.width}×{size.height} · 30 fps
        </span>
      </div>

      <div className="mt-3 overflow-hidden rounded-lg border border-border bg-[#06121E]">
        <canvas
          ref={canvasRef}
          width={size.width}
          height={size.height}
          className={cn("block", aspect === "9:16" ? "mx-auto h-[58vh] w-auto" : "h-auto w-full")}
        />
      </div>

      <audio ref={audioRef} src={audioUrl || undefined} preload="metadata" className="hidden" />

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={playing ? pause : play}
          disabled={exporting}
          className="flex items-center gap-1.5 rounded-lg bg-gold px-3 py-2 font-display text-[11px] font-semibold text-[#06121E] transition-colors hover:bg-[#F3C64F] disabled:opacity-50"
        >
          {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          {playing ? "Pause" : "Play preview"}
        </button>
        <button
          type="button"
          onClick={startExport}
          disabled={exporting || !scenes.length}
          className="flex items-center gap-1.5 rounded-lg border border-border bg-[#06121E] px-3 py-2 text-[11px] font-medium text-foreground transition-colors hover:border-gold/40 disabled:opacity-50"
        >
          {exporting ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin text-gold" />
          ) : (
            <Video className="h-3.5 w-3.5 text-gold" />
          )}
          {exporting ? "Rendering…" : "Export clip"}
        </button>
        <button
          type="button"
          onClick={generating ? stopGeneration : generateImages}
          disabled={missing <= 0 || exporting}
          className="flex items-center gap-1.5 rounded-lg border border-border bg-[#06121E] px-3 py-2 text-[11px] font-medium text-foreground transition-colors hover:border-gold/40 disabled:opacity-50"
        >
          {generating ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin text-gold" />
          ) : (
            <ImagePlus className="h-3.5 w-3.5 text-gold" />
          )}
          {generating ? "Stop" : "Generate images"}
        </button>
        {result ? (
          <a
            href={result.url}
            download={`mitrox-video.${result.ext}`}
            className="ml-auto flex items-center gap-1.5 rounded-lg border border-gold/45 bg-gold/10 px-3 py-2 font-display text-[11px] font-semibold text-gold transition-colors hover:bg-gold/15"
          >
            <Download className="h-3.5 w-3.5" />
            Download .{result.ext}
          </a>
        ) : (
          <span className="font-mono text-[10px] text-muted-foreground">
            {formatTime(progress * total)} / {formatTime(total)}
          </span>
        )}
      </div>

      <input
        type="range"
        min={0}
        max={1000}
        value={Math.round(progress * 1000)}
        onChange={seek}
        className="mt-3 h-1 w-full cursor-pointer accent-[#D4AF37]"
        aria-label="Timeline"
      />

      <p className="mt-2 font-mono text-[10px] text-muted-foreground/70">
        {readyCount}/{Math.min(scenes.length, MAX_SCENES)} scene images ·{" "}
        {exporting ? "recording in real time" : "export records live, so it lasts as long as your voice"}
      </p>

      {generating && status ? (
        <p className="mt-1 font-mono text-[10px] text-gold">
          {status.phase === "wait"
            ? `Scene ${status.scene}/${status.total} · free tier waits ${status.wait}s between images`
            : `Generating scene ${status.scene}/${status.total}…`}
        </p>
      ) : missing > 0 ? (
        <p className="mt-1 font-mono text-[10px] text-muted-foreground/70">
          Free image tier allows one scene every ~45 s — scenes you already generated stay cached.
        </p>
      ) : null}

      {error ? <p className="mt-1 text-[11px] text-destructive">{error}</p> : null}
    </section>
  );
}