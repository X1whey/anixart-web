"use client";
import React, { useEffect, useState } from "react";
import { TopBar, BottomNav, Page, Loading, ErrBox, Empty, Avatar } from "@/components/ui";
import { api } from "@/lib/api/client";
import { useStore } from "@/lib/store";
import Link from "next/link";

export default function Friends() {
  const { token } = useStore();
  const [tab, setTab] = useState("friends");
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  const load = async () => {
    if (!token) { setLoading(false); return; }
    setLoading(true); setErr("");
    try {
      let d: any;
      if (tab === "friends") {
        const me: any = await api.profileInfo();
        d = await api.profileFriendAll(me.profile.id, 0);
      } else if (tab === "in") d = await api.profileFriendRequestsIn(0);
      else if (tab === "out") d = await api.profileFriendRequestsOut(0);
      else d = await api.profileFriendRecommendations();
      setItems(d?.content || d?.recommendations || []);
    } catch (e: any) { setErr(e?.message || "Ошибка"); setItems([]); }
    setLoading(false);
  };
  useEffect(() => { load(); }, [tab, token]);

  const accept = async (id: number) => {
    try { await api.profileFriendRequestRemove(id); load(); } catch (e: any) { alert(e?.message); }
  };
  const reject = async (id: number) => {
    try { await api.profileFriendRequestHide(id); load(); } catch (e: any) { alert(e?.message); }
  };
  const send = async (id: number) => {
    try { await api.profileFriendRequestSend(id); alert("Запрос отправлен"); } catch (e: any) { alert(e?.message); }
  };

  return (
    <>
      <TopBar title="Друзья" />
      <Page>
        {!token && <Empty text="Войдите, чтобы видеть друзей" />}
        {token && (
          <>
            <div style={{ display: "flex", gap: 6, marginBottom: 10, flexWrap: "wrap" }}>
              {[{k:"friends",l:"Друзья"},{k:"in",l:"Входящие"},{k:"out",l:"Исходящие"},{k:"rec",l:"Рекомендации"}].map((t:any) => (
                <button key={t.k} className={"chip " + (tab === t.k ? "on" : "")} onClick={() => setTab(t.k)}>{t.l}</button>
              ))}
            </div>
            {err && <ErrBox msg={err} />}
            {loading ? <Loading /> : (
              <>
                {items.length === 0 && <Empty text="Пусто" />}
                {items.map((f: any) => (
                  <div key={f.id} className="listitem">
                    <Link href={`/profile/${f.id}`}><Avatar src={f.avatar} /></Link>
                    <div style={{ flex: 1 }}>
                      <Link href={`/profile/${f.id}`} style={{ fontWeight: 600 }}>{f.login}</Link>
                      <div className="muted small">{f.status}</div>
                    </div>
                    {tab === "in" && (
                      <div style={{ display: "flex", gap: 4 }}>
                        <button className="btn" onClick={() => accept(f.id)}>Принять</button>
                        <button className="btn secondary" onClick={() => reject(f.id)}>Отклонить</button>
                      </div>
                    )}
                    {tab === "rec" && <button className="btn" onClick={() => send(f.id)}>Добавить</button>}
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