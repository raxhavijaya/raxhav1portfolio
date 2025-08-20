"use client";

import { ThemeProvider as NextThemesProvider, useTheme } from "next-themes";
import { useEffect } from "react";

function ThemeSync() {
  const { resolvedTheme } = useTheme();
  useEffect(() => {
    if (!resolvedTheme) return;
    document.documentElement.dataset.theme = resolvedTheme; // <-- penting
  }, [resolvedTheme]);
  return null;
}

export default function ThemeProvider({ children }) {
  return (
    <NextThemesProvider
      attribute="class" // <html class="light|dark">
      defaultTheme="system"
      enableSystem
      storageKey="theme" // konsisten dengan Toggle
      themes={["light", "dark"]}
      /* JANGAN pakai disableTransitionOnChange kalau mau animasi mulus */
    >
      {children}
      <ThemeSync />
    </NextThemesProvider>
  );
}
