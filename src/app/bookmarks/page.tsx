"use client";
import React, { useEffect, useState } from "react";
import { TopBar, BottomNav, Page, PosterCard, Loading, ErrBox, Empty, Tabs } from "@/components/ui";
import { api } from "@/lib/api/client";
import { useStore } from "@/lib/store";
import Link from "next/link";

const STATUSES = [{k:1,l:"Смотрю"},{k:2,l:"В планах"},{k:3,l:"Просмотрено"},{k:4,l:"Брошено"},{k:5,l:"Любимое"}];

export default function Bookmarks() {
  const { token } = useStore();
  const [tab, setTab] = useState("fav");
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  const load = async () => {
    if (!token) { setLoading(false); return; }
    setLoading(true); setErr("");
    try {
      let d: any;
      if (tab === "fav") d = await api.favoriteAll(0);
      else d = await api.profileListAll(tab, 0);
      setItems(d?.content || []);
    } catch (e:any) { setErr(e?.message || "Ошибка"); setItems([]); }
    setLoading(false);
  };
  useEffect(() => { load(); }, [tab, token]);

  const removeFav = async (rid: number) => {
    try { await api.favoriteDelete(rid); load(); } catch {}
  };

  return (
    <>
      <TopBar title="Закладки" right={token ? <Link href="/downloads" className="iconbtn">⬇</Link> : null} />
      <Page>
        {!token && <Empty text="Войдите, чтобы видеть закладки" />}
        {token && (
          <>
            <Tabs items={[{key:"fav",label:"Избранное"},...STATUSES.map(s=>({key:String(s.k),label:s.l}))]} value={tab} onChange={setTab} />
            {err && <ErrBox msg={err} />}
            {loading ? <Loading /> : (
              <>
                {items.length === 0 && <Empty text="Пусто" />}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 8 }}>
                  {items.map((r:any) => (
                    <div key={r.id} style={{ position: "relative" }}>
                      <Link href={`/release/${r.id}`}>
                        <img src={r.image} alt="" style={{ width: "100%", aspectRatio: "2/3", objectFit: "cover", borderRadius: 10, background: "var(--card2)" }} />
                        <div className="small" style={{ marginTop: 4 }}>{r.title_ru || r.title_original}</div>
                      </Link>
                      {tab === "fav" && <button onClick={() => removeFav(r.id)} style={{ position: "absolute", top: 4, right: 4, background: "rgba(0,0,0,.6)", color: "#fff", borderRadius: 999, width: 24, height: 24, fontSize: 12 }}>✕</button>}
                    </div>
                  ))}
                </div>
              </>
            )}
            <div className="card" style={{ marginTop: 16 }}>
              <div style={{ fontWeight: 700, marginBottom: 8 }}>Импорт / Экспорт</div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button className="btn secondary" onClick={async () => {
                  try {
                    const d = await api.exportBookmarks({});
                    const blob = new Blob([JSON.stringify(d, null, 2)], { type: "application/json" });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement("a"); a.href = url; a.download = "bookmarks.json"; a.click(); URL.revokeObjectURL(url);
                  } catch (e:any) { alert(e?.message); }
                }}>Экспорт</button>
                <label className="btn secondary" style={{ cursor: "pointer" }}>
                  Импорт
                  <input type="file" accept="application/json" style={{ display: "none" }} onChange={async (e) => {
                    const f = e.target.files?.[0]; if (!f) return;
                    try {
                      const txt = await f.text();
                      const json = JSON.parse(txt);
                      await api.importBookmarks(json);
                      alert("Импортировано");
                      load();
                    } catch (err:any) { alert(err?.message || "Ошибка"); }
                  }} />
                </label>
              </div>
            </div>
          </>
        )}
      </Page>
      <BottomNav />
    </>
  );
}