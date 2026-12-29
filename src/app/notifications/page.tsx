"use client";
import React, { useEffect, useState } from "react";
import { TopBar, BottomNav, Page, Loading, ErrBox, Empty } from "@/components/ui";
import { api } from "@/lib/api/client";
import { useStore } from "@/lib/store";
import Link from "next/link";

export default function Notifications() {
  const { token } = useStore();
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [count, setCount] = useState(0);

  const load = async () => {
    if (!token) { setLoading(false); return; }
    setLoading(true); setErr("");
    try {
      const c: any = await api.notificationCount();
      setCount(c?.count ?? 0);
      const d: any = await api.notificationAll(0);
      setItems(d?.content || []);
      await api.notificationRead().catch(() => {});
    } catch (e: any) { setErr(e?.message || "Ошибка"); }
    setLoading(false);
  };
  useEffect(() => { load(); }, [token]);

  const clear = async () => {
    try { await api.notificationDeleteAll(); setItems([]); } catch (e: any) { alert(e?.message); }
  };

  return (
    <>
      <TopBar title="Уведомления" right={token ? <button className="iconbtn" onClick={clear}>✕</button> : null} />
      <Page>
        {!token && <Empty text="Войдите, чтобы видеть уведомления" />}
        {token && (
          <>
            {err && <ErrBox msg={err} />}
            {loading ? <Loading /> : (
              <>
                {items.length === 0 && <Empty text="Нет уведомлений" />}
                {items.map((n: any, i: number) => (
                  <div key={i} className="listitem">
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{n.title || n.message || "Уведомление"}</div>
                      <div className="muted small">{n.description || n.text || ""}</div>
                      {n.release?.id && <Link href={`/release/${n.release.id}`} className="muted small">Открыть релиз →</Link>}
                      {n.article?.id && <Link href={`/article/${n.article.id}`} className="muted small">Открыть статью →</Link>}
                    </div>
                  </div>
                ))}
              </>
            )}
          </>
        )}
      </Page>
      <BottomNav />
    </>
  );
}