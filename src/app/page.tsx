"use client";
import React, { useEffect, useState } from "react";
import { TopBar, BottomNav, Page, Loading, ErrBox, Empty } from "@/components/ui";
import { api } from "@/lib/api/client";
import { useStore } from "@/lib/store";
import { releaseTitle } from "@/lib/img";
import Link from "next/link";

export default function Home() {
  const { token } = useStore();
  const [tab, setTab] = useState("latest");
  const [data, setData] = useState<any>(null);
  const [err, setErr] = useState("");
  const [items, setItems] = useState<any[]>([]);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const sort = tab === "latest" ? 2 : tab === "ongoing" ? 3 : tab === "announce" ? 4 : 1;
        const res: any = await api.filterReleases(0, { sort }).catch(() => null);
        const content = res?.content || [];
        if (!alive) return;
        setItems(content.slice(0, 20));
        if (!data) {
          const [sched, disc, topRes] = await Promise.allSettled([
            api.schedule(),
            api.discoverHub(),
            api.filterReleases(0, { sort: 1 }),
          ]);
          const schedDay = sched.status === "fulfilled" ? sched.value : null;
          const discData = disc.status === "fulfilled" ? disc.value : null;
          const topData = topRes.status === "fulfilled" ? topRes.value : null;
          setData({ schedDay, discData, topData });
        }
      } catch (e: any) { if (alive) setErr(e?.message || "Ошибка"); }
    })();
    return () => { alive = false; };
  }, [tab]);

  if (err) return <><TopBar title="Anixart" /><ErrBox msg={err} /><BottomNav /></>;
  if (!data && items.length === 0) return <><TopBar title="Anixart" /><Loading /><BottomNav /></>;

  return (
    <>
      <TopBar title="Anixart" right={
        <>
          <Link href="/settings" className="iconbtn">⚙</Link>
          <Link href="/notifications" className="iconbtn">🔔</Link>
        </>
      } />
      <Page>
        <Link href="/search" style={{ display: "flex", alignItems: "center", gap: 8, background: "var(--card2)", borderRadius: 999, padding: "8px 12px", marginBottom: 10, border: "1px solid var(--border)" }}>
          <span style={{ color: "var(--muted)" }}>🔍</span>
          <span className="muted">Поиск аниме</span>
        </Link>

        <div className="tabs" style={{ marginBottom: 8 }}>
          {[
            { k: "my", l: "Моя вкладка" },
            { k: "latest", l: "Последнее" },
            { k: "ongoing", l: "Онгоинги" },
            { k: "announce", l: "Анонсы" },
          ].map((t) => (
            <button key={t.k} className={"tab " + (tab === t.k ? "on" : "")} onClick={() => setTab(t.k)}>{t.l}</button>
          ))}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 6, marginBottom: 10 }}>
          {[
            { l: "Популярное", c: "#ffe4e6", href: "/catalog?sort=1" },
            { l: "Расписание", c: "#dbeafe", href: "/catalog" },
            { l: "Коллекции", c: "#ede9fe", href: "/collections" },
            { l: "Фильтр", c: "#ccfbf1", href: "/catalog" },
            { l: "Рандом", c: "#dcfce7", href: "/release/1" },
          ].map((t) => (
            <Link key={t.l} href={t.href} className="card" style={{ background: t.c, border: "none", textAlign: "center", padding: 8, fontSize: 12, fontWeight: 600, boxShadow: "none" }}>{t.l}</Link>
          ))}
        </div>

        {items.length === 0 && <Empty text="Нет данных" />}
        {items.map((r: any) => (
          <Link key={r.id} href={`/release/${r.id}`} className="listitem">
            <img src={r.image} alt="" style={{ width: 80, height: 120, objectFit: "cover", borderRadius: 8, background: "var(--card2)", flexShrink: 0 }} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 2 }}>{r.title_ru || r.title_original}</div>
              <div className="muted small" style={{ marginBottom: 4 }}>
                {r.episodes_released != null && r.episodes_total != null ? `${r.episodes_released} из ${r.episodes_total} эп` : (r.episodes_total ? `${r.episodes_total} эп` : "")}
                {r.grade ? ` · ${Math.round(r.grade * 10) / 10} ★` : ""}
              </div>
              {r.genres && <div className="muted small" style={{ marginBottom: 4 }}>{r.genres.split(",").slice(0,3).map((g:any)=>g.trim()).join(", ")}</div>}
              {r.description && <div className="muted small" style={{ display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{r.description}</div>}
            </div>
          </Link>
        ))}
      </Page>
      <BottomNav />
    </>
  );
}