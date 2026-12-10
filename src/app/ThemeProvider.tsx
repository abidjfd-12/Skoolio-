import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
type Theme = "light" | "dark" | "system";
interface ThemeValue { theme: Theme; resolvedTheme: "light" | "dark"; setTheme: (theme: Theme) => void; toggleTheme: () => void; }
const Context = createContext<ThemeValue | null>(null);
const getSystemTheme = (): "light" | "dark" => typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
const resolve = (theme: Theme): "light" | "dark" => theme === "system" ? getSystemTheme() : theme;
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(() => {
    if (typeof window === "undefined") return "system";
    const stored = localStorage.getItem("skoolio-theme");
    return stored === "light" || stored === "dark" || stored === "system" ? stored : "system";
  });
  const [resolvedTheme, setResolved] = useState<"light" | "dark">(() => resolve(theme));
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = resolvedTheme;
    root.classList.toggle("dark", resolvedTheme === "dark");
    root.style.colorScheme = resolvedTheme;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const update = () => { if (theme === "system") setResolved(resolve("system")); };
    media.addEventListener?.("change", update);
    return () => media.removeEventListener?.("change", update);
  }, [resolvedTheme, theme]);
  const setTheme = useCallback((next: Theme) => { localStorage.setItem("skoolio-theme", next); setThemeState(next); setResolved(resolve(next)); }, []);
  const toggleTheme = useCallback(() => setTheme(resolvedTheme === "dark" ? "light" : "dark"), [resolvedTheme, setTheme]);
  const value = useMemo(() => ({ theme, resolvedTheme, setTheme, toggleTheme }), [theme, resolvedTheme, setTheme, toggleTheme]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function useTheme() { const value = useContext(Context); if (!value) throw new Error("useTheme must be used within ThemeProvider"); return value; }
