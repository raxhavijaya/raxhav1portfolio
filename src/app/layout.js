// src/app/layout.js
import "./styles/globals.css";
import "./styles/token.css";

import ThemeProvider from "../components/layout/ThemeProvider";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import Container from "../components/layout/Container";
import SmoothScroller from "../components/SmoothScroller";

export const metadata = {
  title: "Raxha — Interactive Portfolio",
  description: "Portfolio + AI (RAG mini) by Raxha",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body className="min-h-dvh bg-[var(--bg)] text-[var(--fg)] antialiased">
        <ThemeProvider>
          <Navbar />


          <SmoothScroller>
            <main className="pb-[calc(3.75rem+max(0.5rem,env(safe-area-inset-bottom)))] lg:pb-0">
              <Container className="py-5">{children}</Container>
              <Footer />
            </main>
          </SmoothScroller>
        </ThemeProvider>
      </body>
    </html>
  );
}

