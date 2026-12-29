"use client";
import React, { useEffect, useState } from "react";
import { TopBar, BottomNav, Page, Loading, ErrBox, Empty } from "@/components/ui";
import { api } from "@/lib/api/client";
import { useStore } from "@/lib/store";
import Link from "next/link";

export default function Feed() {
  const { token } = useStore();
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const load = async (p = 0) => {
    if (!token) { setLoading(false); return; }
    setLoading(true); setErr("");
    try {
      const d: any = await api.feedAll(p);
      setItems(p === 0 ? (d?.content || []) : [...items, ...(d?.content || [])]);
      setTotalPages(d?.total_page_count ?? 1);
      setPage(p);
    } catch (e: any) { setErr(e?.message || "Ошибка"); }
    setLoading(false);
  };
  useEffect(() => { load(0); }, [token]);

  return (
    <>
      <TopBar title="Лента" />
      <Page>
        {!token && <Empty text="Войдите, чтобы видеть ленту" />}
        {token && (
          <>
            {err && <ErrBox msg={err} />}
            {loading && items.length === 0 ? <Loading /> : (
              <>
                {items.length === 0 && <Empty text="Пусто" />}
                {items.map((it: any, i: number) => {
                  const r = it.release || it;
                  return (
                    <div key={i} className="listitem">
                      <Link href={r?.id ? `/release/${r.id}` : "#"}><img src={r?.image} alt="" style={{ width: 56, height: 80, objectFit: "cover", borderRadius: 8, background: "var(--card2)" }} /></Link>
                      <div style={{ flex: 1 }}>
                        <Link href={r?.id ? `/release/${r.id}` : "#"} style={{ fontWeight: 600, fontSize: 13 }}>{r?.title_ru || r?.title_original || it.title}</Link>
                        <div className="muted small">{it.message || it.description || ""}</div>
                      </div>
                    </div>
                  );
                })}
                {page + 1 < totalPages && <button className="btn secondary" style={{ width: "100%", marginTop: 12 }} onClick={() => load(page + 1)}>Загрузить ещё</button>}
              </>
            )}
          </>
        )}
      </Page>
      <BottomNav />
    </>
  );
}