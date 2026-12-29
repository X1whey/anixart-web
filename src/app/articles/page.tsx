"use client";
import React, { useEffect, useState } from "react";
import { TopBar, BottomNav, Page, Loading, ErrBox, Empty } from "@/components/ui";
import { api } from "@/lib/api/client";
import { useStore } from "@/lib/store";
import Link from "next/link";

export default function Articles() {
  const { token } = useStore();
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const ch: any = await api.channelAll(0);
        const channels = (ch?.content || []).slice(0, 5);
        const all: any[] = [];
        await Promise.all(channels.map(async (c: any) => {
          try {
            const a: any = await api.channelArticles(c.id, 0);
            for (const art of a?.content || []) all.push({ ...art, _channel: c });
          } catch {}
        }));
        if (!alive) return;
        all.sort((a: any, b: any) => (b.creation_date || 0) - (a.creation_date || 0));
        setItems(all);
      } catch (e: any) { if (alive) setErr(e?.message || "Ошибка"); }
      if (alive) setLoading(false);
    })();
    return () => { alive = false; };
  }, []);

  return (
    <>
      <TopBar title="Статьи" />
      <Page>
        {err && <ErrBox msg={err} />}
        {loading ? <Loading /> : (
          <>
            {items.length === 0 && <Empty text="Нет статей" />}
            {items.map((a: any) => {
              const title = a?.payload?.title || a?.title || "Статья";
              const img = a?.payload?.image || a?.image;
              const channel = a?._channel?.title || a?.channel?.title;
              return (
                <Link key={a.id} href={`/article/${a.id}`} className="listitem">
                  {img && <img src={img} alt="" style={{ width: 72, height: 52, objectFit: "cover", borderRadius: 6, background: "var(--card2)" }} />}
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{title}</div>
                    <div className="muted small">{channel} · {new Date(a.creation_date * 1000).toLocaleDateString("ru")}</div>
                  </div>
                </Link>
              );
            })}
          </>
        )}
      </Page>
      <BottomNav />
    </>
  );
}