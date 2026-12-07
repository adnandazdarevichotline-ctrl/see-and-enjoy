const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";

import { mitroxChat } from "@/lib/server-fns";
import { useProjectFiles, useProjectMessages } from "@/hooks/useWorkspaceData";
import { assistantById } from "@/lib/assistants";
import { speakText, stopSpeaking } from "@/lib/speech";
import AssistantSelector from "@/components/mitrox/AssistantSelector";
import ChatStream from "@/components/mitrox/ChatStream";
import PromptComposer from "@/components/mitrox/PromptComposer";

const MAX_MESSAGE = 50000;
const HISTORY_CHARS = 8000;

export default function AssistantChat({ project, initialAssistant }) {
  const queryClient = useQueryClient();
  const ask = useServerFn(mitroxChat);
  const [assistantId, setAssistantId] = useState(() => assistantById(initialAssistant).id);
  const assistant = assistantById(assistantId);
  const conversationId = project?.id ?? "workspace";
  const { data: messages = [] } = useProjectMessages(conversationId, assistant.id);
  const { data: files = [] } = useProjectFiles(project?.id);
  const [pending, setPending] = useState(false);
  const [mode, setMode] = useState("build");
  const [voiceMode, setVoiceMode] = useState(false);
  const [voiceLang, setVoiceLang] = useState("bs-BA");

  useEffect(() => () => stopSpeaking(), []);

  const fileContext = useMemo(
    () =>
      files.slice(0, 4).map((file) => ({
        path: file.path,
        language: file.language || "text",
        content: (file.content || "").slice(0, 3000),
      })),
    [files],
  );

  const send = async (text) => {
    if (pending) return;
    setPending(true);
    const target = assistant.id;
    try {
      await db.entities.ChatMessage.create({
        project_id: conversationId,
        assistant: target,
        role: "user",
        content: text,
        mode,
      });
      queryClient.invalidateQueries({ queryKey: ["messages", conversationId] });
      const history = [
        ...messages
          .slice(-10)
          .map((message) => ({ role: message.role, content: (message.content ?? "").slice(0, HISTORY_CHARS) }))
          .filter((message) => message.content.length > 0),
        { role: "user", content: text.slice(0, MAX_MESSAGE) },
      ];
      const result = await ask({
        data: {
          messages: history,
          mode,
          assistant: target,
          project: project
            ? {
                name: project.name,
                app_type: project.app_type,
                stack: project.stack ?? [],
                description: project.description ?? "",
              }
            : null,
          files: fileContext,
        },
      });
      const reply = result.reply || "The engine returned an empty answer.";
      await db.entities.ChatMessage.create({
        project_id: conversationId,
        assistant: target,
        role: "assistant",
        content: reply,
        mode,
      });
      if (voiceMode) speakText(reply, { id: `reply-${Date.now()}`, lang: voiceLang });
    } catch (error) {
      await db.entities.ChatMessage.create({
        project_id: conversationId,
        assistant: target,
        role: "assistant",
        content: `**MITROX engine error:** ${error?.message ?? "unknown error"}`,
        mode,
      });
    } finally {
      setPending(false);
      queryClient.invalidateQueries({ queryKey: ["messages", conversationId] });
    }
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <AssistantSelector value={assistant.id} onChange={setAssistantId} />

      <ChatStream
        assistant={assistant}
        messages={messages}
        pending={pending}
        voiceLang={voiceLang}
        emptyState={
          <div className="w-full max-w-md text-center">
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold/80">
              {assistant.number} · {assistant.tagline}
            </p>
            <p className="mt-1.5 font-display text-sm font-semibold text-foreground">{assistant.name}</p>
            <p className="mt-1.5 text-[12px] leading-relaxed text-muted-foreground">{assistant.description}</p>
            <div className="mt-4 flex flex-col gap-1.5">
              {assistant.starters.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => send(suggestion)}
                  className="rounded-lg border border-border bg-[#06121E] px-3 py-2 text-left text-[12px] text-muted-foreground transition-colors hover:border-gold/40 hover:text-foreground"
                >
                  {suggestion}
                </button>
              ))}
            </div>
            {project ? (
              <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground/70">
                Project context · {project.name}
              </p>
            ) : null}
          </div>
        }
      />

      <PromptComposer
        onSend={send}
        pending={pending}
        mode={mode}
        onModeChange={setMode}
        assistant={assistant}
        placeholder={assistant.placeholder}
        voiceMode={voiceMode}
        onVoiceModeChange={setVoiceMode}
        voiceLang={voiceLang}
        onVoiceLangChange={setVoiceLang}
      />
    </div>
  );
}