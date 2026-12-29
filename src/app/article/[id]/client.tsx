"use client";
import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { TopBar, BottomNav, Page, Loading, ErrBox, Empty } from "@/components/ui";
import { api } from "@/lib/api/client";
import { useStore } from "@/lib/store";
import Comments from "@/components/comments";
import Link from "next/link";

export default function ArticleDetail() {
  const params = useParams();
  const id = Number(params?.id);
  const { token } = useStore();
  const [a, setA] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const d: any = await api.articleGet(id);
        if (!alive) return;
        setA(d?.article || d);
      } catch (e: any) { if (alive) setErr(e?.message || "Ошибка"); }
      if (alive) setLoading(false);
    })();
    return () => { alive = false; };
  }, [id]);

  if (err) return <><TopBar title="Статья" /><ErrBox msg={err} /><BottomNav /></>;
  if (loading) return <><TopBar title="Статья" /><Loading /><BottomNav /></>;

  const title = a?.payload?.title || a?.title || "Статья";
  const img = a?.payload?.image || a?.image;
  const body = a?.payload?.body || a?.payload?.text || a?.description;
  const channel = a?.channel?.title;

  return (
    <>
      <TopBar title={title} />
      <Page>
        {img && <img src={img} alt="" style={{ width: "100%", height: 180, objectFit: "cover", borderRadius: 10, marginBottom: 8 }} />}
        <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 4 }}>{title}</div>
        <div className="muted small" style={{ marginBottom: 10 }}>{channel} · {new Date(a?.creation_date * 1000).toLocaleDateString("ru")} · {a?.vote_count} голосов</div>
        {body && <div style={{ lineHeight: 1.5, marginBottom: 10 }}>{typeof body === "string" ? body : JSON.stringify(body)}</div>}
        {token && (
          <div style={{ display: "flex", gap: 6, marginBottom: 10 }}>
            <button className="btn secondary" onClick={async () => { try { await api.articleVote(id, 1); const d: any = await api.articleGet(id); setA(d?.article || d); } catch (e: any) { alert(e?.message); } }}>▲ {a?.vote_count}</button>
            <button className="btn secondary" onClick={async () => { try { await api.articleVote(id, -1); const d: any = await api.articleGet(id); setA(d?.article || d); } catch (e: any) { alert(e?.message); } }}>▼</button>
          </div>
        )}
        <Comments kind="article" targetId={id} />
      </Page>
      <BottomNav />
    </>
  );
}