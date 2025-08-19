"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";


export function Sheet({ open, onOpenChange, children }) {
  if (typeof window === "undefined") return null;
  return createPortal(
    <SheetInner open={open} onOpenChange={onOpenChange}>
      {children}
    </SheetInner>,
    document.body
  );
}

function SheetInner({ open, onOpenChange, children }) {
  // Tutup saat ESC
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") onOpenChange?.(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  // Lock scroll body saat open
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[1100]" aria-modal="true" role="dialog">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-[2px]"
        onClick={() => onOpenChange?.(false)}
      />
      {children}
    </div>
  );
}

export function SheetContent({ side = "right", className = "", children }) {
  const panelRef = useRef(null);

  // Fokuskan panel saat open
  useEffect(() => {
    panelRef.current?.focus();
  }, []);

  const base =
    "absolute bg-[var(--surface)] text-[var(--fg)] outline-none " +
    "shadow-[var(--shadow-soft)] border border-[var(--border)]";

  const fromSide =
    {
      right:
        "right-0 top-0 h-full w-[min(88vw,420px)] translate-x-0 animate-in slide-in-from-right duration-200",
      left: "left-0 top-0 h-full w-[min(88vw,420px)] translate-x-0 animate-in slide-in-from-left duration-200",
      top: "left-0 top-0 w-full h-[min(85vh,520px)] translate-y-0 animate-in slide-in-from-top duration-200",
      bottom:
        "left-0 bottom-0 w-full h-[min(85vh,520px)] translate-y-0 animate-in slide-in-from-bottom duration-200",
    }[side] ?? fromSide.right;

  // Fallback kalau Tailwind belum punya keyframes `animate-in` / `slide-in-*`,
  // transisi tetap halus via transform + opacity.
  const fallbackAnim =
    "transition-transform duration-200 will-change-transform";

  return (
    <div
      ref={panelRef}
      tabIndex={-1}
      className={[
        base,
        fromSide,
        fallbackAnim,
        "pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]",
        "bg-[var(--surface)]",
        className,
      ].join(" ")}
    >
      {children}
    </div>
  );
}

export function SheetHeader({ className = "", children }) {
  return (
    <div
      className={[
        "flex items-center justify-between gap-2 px-4 py-3 border-b border-[var(--border)]",
        className,
      ].join(" ")}
    >
      {children}
    </div>
  );
}

export function SheetTitle({ className = "", children }) {
  return (
    <h2
      className={[
        "text-base font-semibold text-[var(--heading)]",
        className,
      ].join(" ")}
    >
      {children}
    </h2>
  );
}

/**
 * <SheetClose asChild>
 *   <button>...</button>
 * </SheetClose>
 */
export function SheetClose({ asChild = false, children, onClick }) {
  // Kita tambahkan handler close lewat CustomEvent agar tidak coupling.
  const child = Array.isArray(children) ? children[0] : children;

  const handle = (e) => {
    onClick?.(e);
    // Cari Sheet terdekat dan trigger event untuk menutup (di-handle Navbar)
    window.dispatchEvent(new CustomEvent("sheet:close"));
  };

  // Jika asChild, clone element anak agar tidak ubah markup kamu.
  if (asChild && child) {
    return cloneWithOnClick(child, handle);
  }

  return (
    <button type="button" onClick={handle} className="rounded-full">
      {children}
    </button>
  );
}

// Helpers
import { cloneElement, isValidElement } from "react";
function cloneWithOnClick(element, onClick) {
  if (!isValidElement(element)) return element;
  const prev = element.props?.onClick;
  return cloneElement(element, {
    onClick: (e) => {
      prev?.(e);
      onClick?.(e);
    },
  });
}
