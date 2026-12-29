"use client";
import React, { useEffect, useState } from "react";
import { TopBar, BottomNav, Page, Loading, ErrBox, Empty } from "@/components/ui";
import { api } from "@/lib/api/client";
import { useStore } from "@/lib/store";
import Link from "next/link";

export default function Collections() {
  const { token } = useStore();
  const [tab, setTab] = useState("hub");
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");

  const load = async () => {
    setLoading(true); setErr("");
    try {
      let d: any;
      if (tab === "hub") d = await api.collectionHub();
      else if (tab === "all") d = await api.collectionAll(0);
      else if (tab === "mine") d = await api.collectionMyReleases ? await api.collectionAll(0) : null;
      else if (tab === "fav") d = await api.collectionFavoriteAll(0);
      if (tab === "mine" && token) {
        const me: any = await api.profileInfo();
        d = await api.collectionProfileCollections(me.profile.id, 0);
      }
      if (tab === "hub") setItems(d?.weekly || d?.content || []);
      else setItems(d?.content || []);
    } catch (e:any) { setErr(e?.message || "Ошибка"); setItems([]); }
    setLoading(false);
  };
  useEffect(() => { load(); }, [tab, token]);

  const create = async () => {
    if (!title.trim()) return;
    try {
      await api.collectionMyCreate({ title, description: desc });
      setTitle(""); setDesc(""); setTab("mine"); load();
    } catch (e:any) { alert(e?.message); }
  };

  return (
    <>
      <TopBar title="Подборки" />
      <Page>
        <div style={{ display: "flex", gap: 6, marginBottom: 10, flexWrap: "wrap" }}>
          {["hub","all","mine","fav"].map((t) => (
            <button key={t} className={"chip " + (tab === t ? "on" : "")} onClick={() => setTab(t)}>
              {t === "hub" ? "Неделя" : t === "all" ? "Все" : t === "mine" ? "Мои" : "Избранные"}
            </button>
          ))}
        </div>
        {err && <ErrBox msg={err} />}
        {loading ? <Loading /> : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 8 }}>
            {items.map((c:any) => (
              <Link key={c.id} href={`/collections/${c.id}`} className="card" style={{ padding: 0, overflow: "hidden" }}>
                <img src={c.image || c.releases_preview?.[0]?.image} alt="" style={{ width: "100%", height: 120, objectFit: "cover", background: "var(--card2)" }} />
                <div style={{ padding: 8 }}>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{c.title}</div>
                  <div className="muted small">{c.creator?.login} · {c.release_count} релизов</div>
                </div>
              </Link>
            ))}
          </div>
        )}
        {items.length === 0 && !loading && <Empty text="Пусто" />}
        {token && (
          <div className="card" style={{ marginTop: 12 }}>
            <div style={{ fontWeight: 700, marginBottom: 8 }}>Создать подборку</div>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Название" style={{ marginBottom: 6 }} />
            <textarea rows={2} value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Описание" style={{ marginBottom: 6 }} />
            <button className="btn" onClick={create}>Создать</button>
          </div>
        )}
      </Page>
      <BottomNav />
    </>
  );
}