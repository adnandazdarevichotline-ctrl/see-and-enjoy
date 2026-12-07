const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useQuery } from "@tanstack/react-query";

import { listItems } from "@/lib/listItems";

export function useProjects() {
  return useQuery({
    queryKey: ["projects"],
    queryFn: async () =>
      listItems(await db.entities.Project.list({ sort: "-updated_date", limit: 100 })),
  });
}

export function useProjectFiles(projectId) {
  return useQuery({
    queryKey: ["files", projectId],
    enabled: !!projectId,
    queryFn: async () =>
      listItems(await db.entities.ProjectFile.filter({ project_id: projectId }, { sort: "path", limit: 200 })),
  });
}

export function useProjectNotes(projectId) {
  return useQuery({
    queryKey: ["notes", projectId],
    enabled: !!projectId,
    queryFn: async () =>
      listItems(await db.entities.DevNote.filter({ project_id: projectId }, { sort: "-created_date", limit: 100 })),
  });
}

export function useProjectMessages(projectId, assistant) {
  return useQuery({
    queryKey: ["messages", projectId, assistant ?? "all"],
    enabled: !!projectId,
    queryFn: async () => {
      const query = !assistant
        ? { project_id: projectId }
        : assistant === "architect"
          ? { project_id: projectId, $or: [{ assistant: "architect" }, { assistant: { $exists: false } }] }
          : { project_id: projectId, assistant };
      return listItems(await db.entities.ChatMessage.filter(query, { sort: "created_date", limit: 100 }));
    },
  });
}

export function useAllFiles() {
  return useQuery({
    queryKey: ["files", "all"],
    queryFn: async () => listItems(await db.entities.ProjectFile.list({ sort: "-updated_date", limit: 400 })),
  });
}

export function useAllNotes() {
  return useQuery({
    queryKey: ["notes", "all"],
    queryFn: async () => listItems(await db.entities.DevNote.list({ sort: "-created_date", limit: 200 })),
  });
}