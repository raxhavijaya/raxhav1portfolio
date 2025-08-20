// src/components/SmoothScroller.jsx
"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollSmoother } from "gsap/ScrollSmoother";

export default function SmoothScroller({ children }) {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger, ScrollSmoother);
    ScrollSmoother.get()?.kill();

    const smoother = ScrollSmoother.create({
      wrapper: "#smooth-wrapper",
      content: "#smooth-content",
      smooth: 0.8,
      smoothTouch: 0,
      effects: true,
      normalizeScroll: true,
    });

    requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => smoother?.kill();
  }, []);

  return (
    <div id="smooth-wrapper">
      {/* ⬇️ offset di dalam konten yang di-transform */}
      <div id="smooth-content" style={{ paddingTop: "var(--nav-offset)" }}>
        {children}
      </div>
    </div>
  );
}
