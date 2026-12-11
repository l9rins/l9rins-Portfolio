"use client";

/**
 * The site is intentionally dark-only (see Portfolio-Refresh-Handoff.md).
 * This provider is kept as a thin seam so a light theme can be added later
 * without touching every consumer; for now it always reports "dark".
 */
import { createContext, useContext } from "react";

type Theme = "dark";

interface ThemeContextType {
  theme: Theme;
}

const ThemeContext = createContext<ThemeContextType>({ theme: "dark" });

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return <ThemeContext.Provider value={{ theme: "dark" }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}
