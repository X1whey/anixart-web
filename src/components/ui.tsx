"use client";
import React, { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { posterUrl, avatarUrl, releaseTitle } from "@/lib/img";

export function TopBar({ title, right }: { title: string; right?: ReactNode }) {
  return (
    <div className="topbar">
      <h1>{title}</h1>
      {right}
    </div>
  );
}

export function BottomNav() {
  const p = usePathname();
  const items = [
    { href: "/", ico: "🏠", label: "Главная" },
    { href: "/catalog", ico: "🗂️", label: "Каталог" },
    { href: "/search", ico: "🔍", label: "Поиск" },
    { href: "/bookmarks", ico: "🔖", label: "Закладки" },
    { href: "/profile", ico: "👤", label: "Профиль" },
  ];
  return (
    <nav className="bottomnav">
      {items.map((it) => (
        <Link key={it.href} href={it.href} className={p === it.href ? "active" : ""}>
          <span className="ico">{it.ico}</span>
          <span>{it.label}</span>
        </Link>
      ))}
    </nav>
  );
}

export function PosterCard({ r, href }: { r: any; href?: string }) {
  const u = posterUrl(r?.image || r?.poster);
  const title = releaseTitle(r);
  const to = href || `/release/${r.id}`;
  return (
    <Link href={to} className="poster">
      {u ? <img src={u} alt={title} loading="lazy" /> : <div style={{ height: 165, background: "var(--card2)", borderRadius: 10 }} />}
      <div className="t">{title}</div>
    </Link>
  );
}

export function Row({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <div className="section">
      <h2>{title} {action}</h2>
      <div className="row">{children}</div>
    </div>
  );
}

export function Loading() {
  return <div className="container page"><div className="skeleton" style={{ width: "60%" }} /><div className="spacer" /><div className="skeleton" style={{ width: "40%" }} /></div>;
}

export function ErrBox({ msg }: { msg: string }) {
  return <div className="container page"><div className="err">{msg}</div></div>;
}

export function Empty({ text }: { text: string }) {
  return <div className="empty">{text}</div>;
}

export function Avatar({ src, size = 40 }: { src?: string | null; size?: number }) {
  const u = avatarUrl(src);
  return u ? <img src={u} alt="" style={{ width: size, height: size, borderRadius: "50%", objectFit: "cover", background: "var(--card2)" }} /> : <div style={{ width: size, height: size, borderRadius: "50%", background: "var(--card2)" }} />;
}

export function Tabs({ items, value, onChange }: { items: { key: string; label: string }[]; value: string; onChange: (k: string) => void }) {
  return (
    <div className="tabs">
      {items.map((it) => (
        <button key={it.key} className={"tab " + (value === it.key ? "on" : "")} onClick={() => onChange(it.key)}>
          {it.label}
        </button>
      ))}
    </div>
  );
}

export function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return <button className={"chip " + (on ? "on" : "")} onClick={onClick}>{children}</button>;
}

export function Stars({ value, onChange }: { value: number; onChange?: (v: number) => void }) {
  return (
    <div className="stars">
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} className={"star " + (n <= value ? "on" : "")} onClick={() => onChange?.(n)}>{n <= value ? "★" : "☆"}</button>
      ))}
    </div>
  );
}

export function Page({ children }: { children: ReactNode }) {
  return <div className="container page">{children}<div style={{ height: 20 }} /></div>;
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return <div className="section"><h2>{title}</h2>{children}</div>;
}
