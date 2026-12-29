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
    { href: "/", label: "Главная" },
    { href: "/catalog", label: "Каталог" },
    { href: "/collections", label: "Подборки" },
    { href: "/bookmarks", label: "Закладки" },
    { href: "/profile", label: "Профиль" },
  ];
  return (
    <nav className="bottomnav">
      {items.map((it) => (
        <Link key={it.href} href={it.href} className={p === it.href ? "active" : ""}>
          <span className="ico">{it.label.charAt(0)}</span>
          <span>{it.label}</span>
        </Link>
      ))}
    </nav>
  );
}

export function PosterCard({ r, href }: { r: any; href?: string }) {
  const u = posterUrl(r?.image || r?.poster);
  const title = releaseTitle(r);
  const genres = r?.genres ? r.genres.split(",").slice(0,3).map((g:any)=>g.trim()).join(", ") : "";
  const rating = r?.grade ? Math.round(r.grade*10)/10 + "" : "-";
  const episodes = r?.episodes_total != null ? r.episodes_total + " эп" : "";
  const to = href || `/release/${r.id}`;
  return (
    <Link href={to} className="poster">
      <div className="poster-img" style={{ width: 100, height: 150, borderRadius: 10, overflow: "hidden", flexShrink: 0 }}>
        {u ? <img src={u} alt={title} loading="lazy" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <div style={{ width: "100%", height: "100%", background: "var(--card2)" }} />}
      </div>
      <div className="poster-info" style={{ paddingLeft: 12, flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
        <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 4 }}>{title}</div>
        {genres && <div style={{ fontSize: 10, color: "#6b7280", marginBottom: 4 }}>{genres}</div>}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 11, color: "#6b7280" }}>
          {rating}<span>·</span>{episodes}
        </div>
      </div>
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
