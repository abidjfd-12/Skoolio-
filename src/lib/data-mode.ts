export type DataMode = "demo" | "supabase";
export function getDataMode(): DataMode {
  return import.meta.env.VITE_DATA_MODE === "supabase" ? "supabase" : "demo";
}
export function isDemoFallbackForUnmigratedModule(): boolean {
  return getDataMode() === "supabase";
}
export function createRepositoryFactory<T>(adapters: { demo: T; supabase?: T }) {
  return (mode: DataMode = getDataMode()): T => {
    if (mode === "supabase" && adapters.supabase) return adapters.supabase;
    return adapters.demo;
  };
}
