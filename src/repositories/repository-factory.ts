import { getDataMode, type DataMode } from "@/lib/data-mode";
export interface RepositoryPair<T> { demo: T; supabase?: T }
export function repositoryFor<T>(pair: RepositoryPair<T>, mode: DataMode = getDataMode()): T {
  if (mode === "supabase" && pair.supabase) return pair.supabase;
  return pair.demo;
}
