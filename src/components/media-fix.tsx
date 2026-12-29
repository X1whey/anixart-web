"use client";
import { useEffect } from "react";

// Any <img> that still points to a blocked external host is retried through the proxy.
// If the proxy also fails, the image is hidden so the card background shows instead of a broken icon.
export default function MediaFix() {
  useEffect(() => {
    const onErr = (e: Event) => {
      const el = e.target as HTMLImageElement | null;
      if (!el || el.tagName !== "IMG") return;
      const src = el.getAttribute("src") || "";
      if (!src) return;
      if (el.dataset.fb === "proxy") {
        el.dataset.fb = "dead";
        el.style.visibility = "hidden";
        return;
      }
      if (src.includes("images.weserv.nl")) return;
      const clean = src.replace(/^https?:\/\//, "");
      el.dataset.fb = "proxy";
      el.src = "https://images.weserv.nl/?url=" + encodeURIComponent(clean);
    };
    document.addEventListener("error", onErr, true);
    return () => document.removeEventListener("error", onErr, true);
  }, []);
  return null;
}
