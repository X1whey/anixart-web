"use client";
import React, { useEffect, useState } from "react";
import { TopBar, BottomNav, Page, PosterCard, Loading, ErrBox, Empty } from "@/components/ui";
import { api } from "@/lib/api/client";
import { useStore } from "@/lib/store";
import Link from "next/link";

export default function History() {
  const { token } = useStore();
  const [items, setItems] = useState<any[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  const load = async (p = 0) => {
    if (!token) { setLoading(false); return; }
    setLoading(true); setErr("");
    try {
      const d: any = await api.historyAll(p);
      setItems(p === 0 ? (d?.content || []) : [...items, ...(d?.content || [])]);
      setTotalPages(d?.total_page_count ?? 1);
      setPage(p);
    } catch (e:any) { setErr(e?.message || "Ошибка"); }
    setLoading(false);
  };
  useEffect(() => { load(0); }, [token]);

  const remove = async (rid: number) => {
    try { await api.historyDelete(rid); load(0); } catch {}
  };

  return (
    <>
      <TopBar title="История просмотров" />
      <Page>
        {!token && <Empty text="Войдите, чтобы видеть историю" />}
        {token && (
          <>
            {err && <ErrBox msg={err} />}
            {loading && items.length === 0 ? <Loading /> : (
              <>
                {items.length === 0 && <Empty text="Пусто" />}
                {items.map((h:any, i:number) => {
                  const r = h.release || h;
                  return (
                    <div key={i} className="listitem">
                      <Link href={`/release/${r.id}`}><img src={r.image} alt="" style={{ width: 56, height: 80, objectFit: "cover", borderRadius: 8, background: "var(--card2)" }} /></Link>
                      <div style={{ flex: 1 }}>
                        <Link href={`/release/${r.id}`} style={{ fontWeight: 600 }}>{r.title_ru || r.title_original}</Link>
                        <div className="muted small">{h.position ? `Серия ${h.position}` : ""} {h.timestamp ? new Date(h.timestamp*1000).toLocaleDateString("ru") : ""}</div>
                        <div style={{ display: "flex", gap: 6, marginTop: 6 }}>
                          {h.sourceId && h.position && <Link href={`/watch/${r.id}/${h.sourceId}/${h.position}`} className="btn secondary" style={{ padding: "4px 8px", fontSize: 12 }}>Продолжить</Link>}
                          <button className="btn secondary" style={{ padding: "4px 8px", fontSize: 12 }} onClick={() => remove(r.id)}>Удалить</button>
                        </div>
                      </div>
                    </div>
                  );
                })}
                {page + 1 < totalPages && <button className="btn secondary" style={{ width: "100%", marginTop: 10 }} onClick={() => load(page+1)}>Ещё</button>}
              </>
            )}
          </>
        )}
      </Page>
      <BottomNav />
    </>
  );
}