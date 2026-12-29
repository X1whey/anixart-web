"use client";
import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { TopBar, BottomNav, Page, Loading, ErrBox, Empty } from "@/components/ui";
import { api } from "@/lib/api/client";
import { useStore } from "@/lib/store";
import Link from "next/link";

export default function CollectionDetail() {
  const params = useParams();
  const id = Number(params?.id);
  const { token } = useStore();
  const [c, setC] = useState<any>(null);
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const d: any = await api.collectionGet(id);
        if (!alive) return;
        setC(d?.collection || d);
        const r: any = await api.collectionReleases(id, 0);
        if (!alive) return;
        setItems(r?.content || []);
        setTotalPages(r?.total_page_count ?? 1);
      } catch (e: any) { if (alive) setErr(e?.message || "Ошибка"); }
      if (alive) setLoading(false);
    })();
    return () => { alive = false; };
  }, [id]);

  const loadMore = async () => {
    try {
      const r: any = await api.collectionReleases(id, page + 1);
      setItems([...items, ...(r?.content || [])]);
      setPage(page + 1);
      setTotalPages(r?.total_page_count ?? totalPages);
    } catch {}
  };

  if (err) return <><TopBar title="Подборка" /><ErrBox msg={err} /><BottomNav /></>;
  if (loading) return <><TopBar title="Подборка" /><Loading /><BottomNav /></>;

  return (
    <>
      <TopBar title={c?.title || "Подборка"} />
      <Page>
        {c?.image && <img src={c.image} alt="" style={{ width: "100%", height: 160, objectFit: "cover", borderRadius: 10, marginBottom: 8 }} />}
        {c?.description && <div className="muted" style={{ marginBottom: 8 }}>{c.description}</div>}
        <div className="muted small" style={{ marginBottom: 8 }}>{c?.creator?.login} · {c?.release_count ?? items.length} релизов</div>
        {token && (
          <button className="btn secondary" style={{ marginBottom: 8 }} onClick={async () => {
            try {
              if (c?.is_favorite) await api.collectionFavoriteDelete(id); else await api.collectionFavoriteAdd(id);
              const d: any = await api.collectionGet(id); setC(d?.collection || d);
            } catch (e: any) { alert(e?.message); }
          }}>{c?.is_favorite ? "★ В избранном" : "☆ В избранное"}</button>
        )}
        {items.length === 0 && <Empty text="Пусто" />}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 8 }}>
          {items.map((r: any) => (
            <Link key={r.id} href={`/release/${r.id}`}>
              <img src={r.image} alt="" style={{ width: "100%", aspectRatio: "2/3", objectFit: "cover", borderRadius: 10, background: "var(--card2)" }} />
              <div className="small" style={{ marginTop: 4 }}>{r.title_ru || r.title_original}</div>
            </Link>
          ))}
        </div>
        {page + 1 < totalPages && <button className="btn secondary" style={{ width: "100%", marginTop: 12 }} onClick={loadMore}>Загрузить ещё</button>}
      </Page>
      <BottomNav />
    </>
  );
}