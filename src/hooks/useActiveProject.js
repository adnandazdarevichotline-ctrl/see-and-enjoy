import { useEffect, useState } from "react";

const KEY = "mitrox.activeProject";
let currentId = null;
const listeners = new Set();

export function readActiveProjectId() {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(KEY);
}

export function setActiveProjectId(id) {
  currentId = id || null;
  if (typeof window !== "undefined") {
    if (id) window.localStorage.setItem(KEY, id);
    else window.localStorage.removeItem(KEY);
  }
  listeners.forEach((listener) => listener(currentId));
}

export function subscribeActiveProject(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** The project the workspace is focused on, shared across every screen. */
export function useActiveProject(projects = []) {
  const [projectId, setProjectId] = useState(null);

  useEffect(() => {
    const stored = readActiveProjectId();
    currentId = stored;
    setProjectId(stored);
    return subscribeActiveProject(setProjectId);
  }, []);

  return {
    projectId,
    project: projects.find((p) => p.id === projectId) ?? null,
    projects,
    selectProject: setActiveProjectId,
  };
}