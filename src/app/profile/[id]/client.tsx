"use client";
import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { TopBar, BottomNav, Page, Loading, ErrBox, Avatar } from "@/components/ui";
import { api } from "@/lib/api/client";
import { useStore } from "@/lib/store";
import Link from "next/link";

export default function UserProfile() {
  const params = useParams();
  const id = Number(params?.id);
  const { token } = useStore();
  const [p, setP] = useState<any>(null);
  const [err, setErr] = useState("");
  const [friends, setFriends] = useState<any[]>([]);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const d: any = await api.profileGet(id);
        if (!alive) return;
        setP(d?.profile || d);
        const f = await api.profileFriendAll(id, 0).catch(() => null);
        setFriends(f?.content || []);
      } catch (e:any) { if (alive) setErr(e?.message || "Ошибка"); }
    })();
    return () => { alive = false; };
  }, [id]);

  if (err) return <><TopBar title="Профиль" /><ErrBox msg={err} /><BottomNav /></>;
  if (!p) return <><TopBar title="Профиль" /><Loading /><BottomNav /></>;

  return (
    <>
      <TopBar title={p.login} right={token ? <Link href={`/profile`} className="iconbtn">⚙️</Link> : null} />
      <Page>
        <div className="card" style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <Avatar src={p.avatar} size={64} />
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: 18 }}>{p.login}</div>
            <div className="muted small">ID {p.id} {p.is_verified ? "✓" : ""} {p.is_online ? "🟢 онлайн" : ""}</div>
            <div className="muted small">{p.status}</div>
          </div>
        </div>
        {token && (
          <div style={{ display: "flex", gap: 6, margin: "10px 0", flexWrap: "wrap" }}>
            <button className="btn" onClick={async () => { try { await api.profileFriendRequestSend(id); alert("Запрос отправлен"); } catch (e:any) { alert(e?.message); } }}>Добавить в друзья</button>
            <button className="btn secondary" onClick={async () => { try { await api.profileBlockListAdd(id); alert("Заблокирован"); } catch (e:any) { alert(e?.message); } }}>Заблокировать</button>
          </div>
        )}
        <div className="card grid2" style={{ marginTop: 10 }}>
          <Info label="В избранном" val={String(p.favorite_count ?? 0)} />
          <Info label="Просмотрено серий" val={String(p.watched_episode_count ?? 0)} />
          <Info label="Друзей" val={String(p.friend_count ?? 0)} />
          <Info label="Подборок" val={String(p.collection_count ?? 0)} />
        </div>
        {p.history?.length > 0 && (
          <div className="section">
            <h2>История</h2>
            <div className="row">{p.history.slice(0, 12).map((r:any) => <Link key={r.id} href={`/release/${r.id}`} className="poster"><img src={r.image} alt="" style={{ width: 110, height: 165, objectFit: "cover", borderRadius: 10, background: "var(--card2)" }} /><div className="t">{r.title_ru || r.title_original}</div></Link>)}</div>
          </div>
        )}
        {friends.length > 0 && (
          <div className="section">
            <h2>Друзья</h2>
            {friends.slice(0, 20).map((f:any) => (
              <Link key={f.id} href={`/profile/${f.id}`} className="listitem">
                <Avatar src={f.avatar} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600 }}>{f.login}</div>
                  <div className="muted small">{f.status}</div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </Page>
      <BottomNav />
    </>
  );
}
function Info({ label, val }: { label: string; val: string }) {
  return <div><div className="muted small">{label}</div><div style={{ fontWeight: 600, fontSize: 13 }}>{val}</div></div>;
}
