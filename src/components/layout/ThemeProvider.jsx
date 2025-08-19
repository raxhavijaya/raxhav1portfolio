"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";

export default function ThemeProvider({ children }) {
  return (
    <NextThemesProvider
      attribute="class" // <html class="light|dark">
      defaultTheme="system"
      enableSystem
      // NOTE: biarkan transisi jalan saat user toggle
      themes={["light", "dark"]}
    >
      {children}
    </NextThemesProvider>
  );
}
