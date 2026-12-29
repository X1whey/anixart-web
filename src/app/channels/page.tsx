"use client";
import React, { useEffect, useState } from "react";
import { TopBar, BottomNav, Page, Loading, ErrBox, Empty } from "@/components/ui";
import { api } from "@/lib/api/client";
import { useStore } from "@/lib/store";
import Link from "next/link";

export default function Channels() {
  const { token } = useStore();
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const load = async (p = 0) => {
    setLoading(true); setErr("");
    try {
      const d: any = await api.channelAll(p);
      setItems(p === 0 ? (d?.content || []) : [...items, ...(d?.content || [])]);
      setTotalPages(d?.total_page_count ?? 1);
      setPage(p);
    } catch (e: any) { setErr(e?.message || "Ошибка"); }
    setLoading(false);
  };
  useEffect(() => { load(0); }, []);

  return (
    <>
      <TopBar title="Каналы" />
      <Page>
        {err && <ErrBox msg={err} />}
        {loading && items.length === 0 ? <Loading /> : (
          <>
            {items.length === 0 && <Empty text="Нет каналов" />}
            {items.map((ch: any) => (
              <Link key={ch.id} href={`/channel/${ch.id}`} className="listitem">
                <img src={ch.avatar} alt="" style={{ width: 44, height: 44, borderRadius: "50%", objectFit: "cover", background: "var(--card2)" }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600 }}>{ch.title}</div>
                  <div className="muted small">{ch.subscriber_count} подписчиков · {ch.description?.slice(0,60)}</div>
                </div>
              </Link>
            ))}
            {page + 1 < totalPages && <button className="btn secondary" style={{ width: "100%", marginTop: 12 }} onClick={() => load(page + 1)}>Загрузить ещё</button>}
          </>
        )}
      </Page>
      <BottomNav />
    </>
  );
}