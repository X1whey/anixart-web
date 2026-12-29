"use client";
import React, { useState } from "react";
import { TopBar, BottomNav, Page, PosterCard, Avatar, Loading, ErrBox, Empty, Tabs } from "@/components/ui";
import { api } from "@/lib/api/client";
import { useStore } from "@/lib/store";
import Link from "next/link";

const TABS = [
  { key: "releases", label: "Релизы" },
  { key: "collections", label: "Подборки" },
  { key: "channels", label: "Каналы" },
  { key: "profiles", label: "Профили" },
  { key: "articles", label: "Статьи" },
  { key: "history", label: "История" },
  { key: "favorites", label: "Избранное" },
];

export default function Search() {
  const { token } = useStore();
  const [q, setQ] = useState("");
  const [tab, setTab] = useState("releases");
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [searched, setSearched] = useState(false);

  const run = async () => {
    if (!q.trim()) return;
    setLoading(true); setErr(""); setSearched(true);
    try {
      let d: any;
      if (tab === "releases") d = await api.searchReleases(0, q.trim());
      else if (tab === "collections") d = await api.searchCollections(0, q.trim());
      else if (tab === "channels") d = await api.searchChannels(0, q.trim());
      else if (tab === "profiles") d = await api.searchProfiles(0, q.trim());
      else if (tab === "articles") d = await api.searchArticles(0, q.trim());
      else if (tab === "history") d = await api.searchHistory(0, q.trim());
      else if (tab === "favorites") d = await api.searchFavorites(0, q.trim());
      setItems(d?.content || []);
    } catch (e: any) { setErr(e?.message || "Ошибка"); setItems([]); }
    setLoading(false);
  };

  return (
    <>
      <TopBar title="Поиск" />
      <Page>
        <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Поиск..." onKeyDown={(e) => e.key === "Enter" && run()} />
          <button className="btn" onClick={run}>Найти</button>
        </div>
        <Tabs items={TABS} value={tab} onChange={(k) => { setTab(k); setItems([]); setSearched(false); }} />
        {err && <ErrBox msg={err} />}
        {loading && <Loading />}
        {!loading && searched && items.length === 0 && <Empty text="Ничего не найдено" />}
        <div>
          {items.map((it: any, i: number) => {
            if (tab === "releases") return <LinkRow key={i} href={`/release/${it.id}`} img={it.image} title={it.title_ru || it.title_original} sub={it.genres} />;
            if (tab === "collections") return <LinkRow key={i} href={`/collections/${it.id}`} img={it.image} title={it.title} sub={it.creator?.login} />;
            if (tab === "channels") return <LinkRow key={i} href={`/channel/${it.id}`} img={it.avatar || it.cover} title={it.title || it.name} sub={it.description} />;
            if (tab === "profiles") return (
              <Link key={i} href={`/profile/${it.id}`} className="listitem">
                <Avatar src={it.avatar} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600 }}>{it.login}</div>
                  <div className="muted small">{it.status}</div>
                </div>
              </Link>
            );
            if (tab === "articles") return <LinkRow key={i} href={`/article/${it.id}`} img={it.image} title={it.title} sub={it.channel?.title} />;
            return <LinkRow key={i} href="#" img={it.release?.image} title={it.release?.title_ru || it.title} sub={it.message} />;
          })}
        </div>
        {!token && (tab === "history" || tab === "favorites") && <Empty text="Войдите, чтобы искать в истории/избранном" />}
      </Page>
      <BottomNav />
    </>
  );
}

function LinkRow({ href, img, title, sub }: { href: string; img?: string; title?: string; sub?: string }) {
  return (
    <Link href={href} className="listitem">
      {img && <img src={img} alt="" style={{ width: 44, height: 60, objectFit: "cover", borderRadius: 8, background: "var(--card2)" }} />}
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 600 }}>{title || "—"}</div>
        <div className="muted small" style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{sub}</div>
      </div>
    </Link>
  );
}
