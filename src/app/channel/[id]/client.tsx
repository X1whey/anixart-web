"use client";
import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { TopBar, BottomNav, Page, Loading, ErrBox, Empty } from "@/components/ui";
import { api } from "@/lib/api/client";
import { useStore } from "@/lib/store";
import Link from "next/link";

export default function ChannelDetail() {
  const params = useParams();
  const id = Number(params?.id);
  const { token } = useStore();
  const [ch, setCh] = useState<any>(null);
  const [articles, setArticles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const d: any = await api.channelGet(id);
        if (!alive) return;
        setCh(d?.channel || d);
        const a: any = await api.channelArticles(id, 0);
        if (!alive) return;
        setArticles(a?.content || []);
        setTotalPages(a?.total_page_count ?? 1);
      } catch (e: any) { if (alive) setErr(e?.message || "Ошибка"); }
      if (alive) setLoading(false);
    })();
    return () => { alive = false; };
  }, [id]);

  const loadMore = async () => {
    try {
      const a: any = await api.channelArticles(id, page + 1);
      setArticles([...articles, ...(a?.content || [])]);
      setPage(page + 1);
      setTotalPages(a?.total_page_count ?? totalPages);
    } catch {}
  };

  const toggleSub = async () => {
    if (!token) return;
    try {
      if (ch?.is_subscribed) await api.channelUnsubscribe(id); else await api.channelSubscribe(id);
      const d: any = await api.channelGet(id); setCh(d?.channel || d);
    } catch (e: any) { alert(e?.message); }
  };

  if (err) return <><TopBar title="Канал" /><ErrBox msg={err} /><BottomNav /></>;
  if (loading) return <><TopBar title="Канал" /><Loading /><BottomNav /></>;

  return (
    <>
      <TopBar title={ch?.title || "Канал"} />
      <Page>
        {ch?.cover && <img src={ch.cover} alt="" style={{ width: "100%", height: 140, objectFit: "cover", borderRadius: 10, marginBottom: 8 }} />}
        <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 8 }}>
          <img src={ch?.avatar} alt="" style={{ width: 48, height: 48, borderRadius: "50%", objectFit: "cover", background: "var(--card2)" }} />
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700 }}>{ch?.title}</div>
            <div className="muted small">{ch?.subscriber_count} подписчиков</div>
          </div>
          {token && <button className={"btn " + (ch?.is_subscribed ? "secondary" : "")} onClick={toggleSub}>{ch?.is_subscribed ? "Отписаться" : "Подписаться"}</button>}
        </div>
        {ch?.description && <div className="muted" style={{ marginBottom: 10 }}>{ch.description}</div>}
        <div style={{ fontWeight: 700, marginBottom: 6 }}>Статьи</div>
        {articles.length === 0 && <Empty text="Нет статей" />}
        {articles.map((a: any) => {
          const title = a?.payload?.title || a?.title || "Статья";
          const img = a?.payload?.image || a?.image;
          return (
            <Link key={a.id} href={`/article/${a.id}`} className="listitem">
              {img && <img src={img} alt="" style={{ width: 60, height: 44, objectFit: "cover", borderRadius: 6, background: "var(--card2)" }} />}
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 13 }}>{title}</div>
                <div className="muted small">{new Date(a.creation_date * 1000).toLocaleDateString("ru")} · {a.comment_count} комм.</div>
              </div>
            </Link>
          );
        })}
        {page + 1 < totalPages && <button className="btn secondary" style={{ width: "100%", marginTop: 12 }} onClick={loadMore}>Загрузить ещё</button>}
      </Page>
      <BottomNav />
    </>
  );
}