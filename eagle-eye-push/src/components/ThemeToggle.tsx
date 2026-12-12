"use client";
import { Moon, Sun } from "lucide-react";

// The saved choice is applied before the page paints by the small script in layout.tsx.
export default function ThemeToggle() {
  function toggle() {
    const root = document.documentElement;
    const current = root.dataset.theme || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    const next = current === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch { /* private mode: the choice just lasts for this visit */ }
  }
  return <button type="button" className="theme-toggle" onClick={toggle} aria-label="Switch between light and dark theme">
    <Moon className="icon-moon" size={16} aria-hidden="true"/><Sun className="icon-sun" size={16} aria-hidden="true"/>
  </button>;
}
