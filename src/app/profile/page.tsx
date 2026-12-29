"use client";
import React, { useEffect, useState } from "react";
import { TopBar, BottomNav, Page, Loading, ErrBox, Avatar } from "@/components/ui";
import { api } from "@/lib/api/client";
import { useStore } from "@/lib/store";
import { avatarUrl } from "@/lib/img";
import Link from "next/link";

export default function Profile() {
  const { token, profile, logout, refreshProfile } = useStore();
  const [p, setP] = useState<any>(profile);
  const [err, setErr] = useState("");
  const [tab, setTab] = useState("info");
  const [statusText, setStatusText] = useState("");
  const [badges, setBadges] = useState<any[]>([]);

  useEffect(() => {
    if (!token) return;
    (async () => {
      try {
        const d: any = await api.profileInfo();
        setP(d?.profile || d);
        if (d?.profile) await refreshProfile();
        const b = await api.profileBadgeList(d?.profile?.id).catch(() => null);
        setBadges(b?.badges || b?.content || []);
      } catch (e:any) { setErr(e?.message || "Ошибка"); }
    })();
  }, [token]);

  if (!token) return (
    <>
      <TopBar title="Профиль" />
      <Page>
        <div className="card" style={{ textAlign: "center" }}>
          <div style={{ fontSize: 48, marginBottom: 8 }}>👤</div>
          <div style={{ marginBottom: 12 }}>Вы не вошли в аккаунт</div>
          <Link href="/auth" className="btn">Войти / Зарегистрироваться</Link>
        </div>
      </Page>
      <BottomNav />
    </>
  );
  if (!p) return <><TopBar title="Профиль" /><Loading /><BottomNav /></>;

  const saveStatus = async () => {
    try { await api.profileStatusEdit(statusText || p.status || ""); await refreshProfile(); setP({ ...p, status: statusText }); } catch (e:any) { alert(e?.message); }
  };

  return (
    <>
      <TopBar title="Профиль" right={<button className="iconbtn" onClick={() => { logout(); window.location.href = "/anixart-web/"; }}>🚪</button>} />
      <Page>
        {err && <ErrBox msg={err} />}
        <div className="card" style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <Avatar src={p.avatar} size={64} />
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: 18 }}>{p.login}</div>
            <div className="muted small">ID {p.id} · {p.is_verified ? "✓ верифицирован" : ""} {p.is_sponsor ? "★ спонсор" : ""}</div>
            <div className="muted small">{p.status}</div>
          </div>
        </div>

        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", margin: "12px 0" }}>
          {["info","stats","settings","badges","friends","themes"].map((t) => (
            <button key={t} className={"chip " + (tab === t ? "on" : "")} onClick={() => setTab(t)}>
              {t === "info" ? "Инфо" : t === "stats" ? "Статистика" : t === "settings" ? "Настройки" : t === "badges" ? "Бейджи" : t === "friends" ? "Друзья" : "Темы"}
            </button>
          ))}
        </div>

        {tab === "info" && (
          <div className="card">
            <div style={{ marginBottom: 8 }}>
              <label className="small muted">Статус</label>
              <div style={{ display: "flex", gap: 6 }}>
                <input value={statusText || p.status || ""} onChange={(e) => setStatusText(e.target.value)} />
                <button className="btn" onClick={saveStatus}>OK</button>
              </div>
            </div>
            <Info label="Регистрация" val={p.register_date ? new Date(p.register_date * 1000).toLocaleDateString("ru") : "—"} />
            <Info label="Последняя активность" val={p.last_activity_time ? new Date(p.last_activity_time * 1000).toLocaleString("ru") : "—"} />
            <Info label="VK" val={p.vk_page || "—"} />
            <Info label="Telegram" val={p.tg_page || "—"} />
            <Info label="Instagram" val={p.inst_page || "—"} />
            <div style={{ marginTop: 10, display: "flex", gap: 6, flexWrap: "wrap" }}>
              <Link href="/notifications" className="btn secondary">Уведомления</Link>
              <Link href="/collections" className="btn secondary">Подборки</Link>
              <Link href="/channels" className="btn secondary">Каналы</Link>
              <Link href="/settings" className="btn secondary">Настройки приложения</Link>
            </div>
          </div>
        )}

        {tab === "stats" && (
          <div className="card grid2">
            <Info label="В избранном" val={String(p.favorite_count ?? 0)} />
            <Info label="Просмотрено серий" val={String(p.watched_episode_count ?? 0)} />
            <Info label="Время просмотра" val={formatTime(p.watched_time)} />
            <Info label="Друзей" val={String(p.friend_count ?? 0)} />
            <Info label="Подборок" val={String(p.collection_count ?? 0)} />
            <Info label="Комментариев" val={String(p.comment_count ?? 0)} />
            <Info label="Смотрю" val={String(p.watching_count ?? 0)} />
            <Info label="В планах" val={String(p.plan_count ?? 0)} />
            <Info label="Просмотрено" val={String(p.completed_count ?? 0)} />
            <Info label="Брошено" val={String(p.dropped_count ?? 0)} />
            <Info label="Оценка" val={String(p.rating_score ?? 0)} />
          </div>
        )}

        {tab === "settings" && (
          <div className="card">
            <div style={{ fontWeight: 700, marginBottom: 8 }}>Приватность</div>
            <Toggle label="Скрыть счётчики" value={!!p.is_counts_hidden} onChange={async (v) => { await api.profilePrivacyCountsEdit(v); await refreshProfile(); setP({ ...p, is_counts_hidden: v }); }} />
            <Toggle label="Скрыть статистику" value={!!p.is_stats_hidden} onChange={async (v) => { await api.profilePrivacyStatsEdit(v); await refreshProfile(); setP({ ...p, is_stats_hidden: v }); }} />
            <Toggle label="Скрыть соцсети" value={!!p.is_social_hidden} onChange={async (v) => { await api.profilePrivacySocialEdit(v); await refreshProfile(); setP({ ...p, is_social_hidden: v }); }} />
            <Toggle label="Запретить запросы в друзья" value={!!p.is_friend_requests_disallowed} onChange={async (v) => { await api.profilePrivacyFriendRequestsEdit(v); await refreshProfile(); setP({ ...p, is_friend_requests_disallowed: v }); }} />
            <Toggle label="Режим инкогнито" value={!!p.is_incognito} onChange={async () => { await api.profilePrivacyIncognitoEdit(); await refreshProfile(); setP({ ...p, is_incognito: !p.is_incognito }); }} />
            <hr />
            <div style={{ fontWeight: 700, marginBottom: 8 }}>Аккаунт</div>
            <AccountActions p={p} refresh={async () => { await refreshProfile(); const d:any = await api.profileInfo(); setP(d?.profile||d); }} />
          </div>
        )}

        {tab === "badges" && (
          <div className="card">
            {badges.length === 0 && <div className="muted">Нет бейджей</div>}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {badges.map((b:any) => (
                <div key={b.id} style={{ textAlign: "center", width: 80 }}>
                  {b.image_url && <img src={b.image_url} alt="" style={{ width: 64, height: 64, margin: "0 auto" }} />}
                  <div className="small">{b.name}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "friends" && <Link href="/friends" className="btn" style={{ width: "100%" }}>Открыть друзей</Link>}

        {tab === "themes" && <Themes p={p} setP={setP} refreshProfile={refreshProfile} />}
      </Page>
      <BottomNav />
    </>
  );
}

function Info({ label, val }: { label: string; val: string }) {
  return <div><div className="muted small">{label}</div><div style={{ fontWeight: 600, fontSize: 13 }}>{val}</div></div>;
}
function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: "1px solid var(--border)" }}>
      <span>{label}</span>
      <button className={"chip " + (value ? "on" : "")} onClick={() => onChange(!value)}>{value ? "Вкл" : "Выкл"}</button>
    </div>
  );
}
function formatTime(s?: number) {
  if (!s) return "0";
  const h = Math.floor(s / 3600); const m = Math.floor((s % 3600) / 60);
  return `${h}ч ${m}м`;
}

function AccountActions({ p, refresh }: { p: any; refresh: () => Promise<void> }) {
  const [login, setLogin] = useState("");
  const [oldPw, setOldPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState("");
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div>
        <label className="small muted">Сменить логин</label>
        <div style={{ display: "flex", gap: 6 }}>
          <input value={login} onChange={(e) => setLogin(e.target.value)} placeholder="новый логин" />
          <button className="btn" onClick={async () => { try { await api.profileLoginChange(login); await api.profileLoginInfo(); setMsg("Логин изменён"); refresh(); } catch (e:any) { setMsg(e?.message); } }}>OK</button>
        </div>
      </div>
      <div>
        <label className="small muted">Сменить пароль</label>
        <input value={oldPw} onChange={(e) => setOldPw(e.target.value)} placeholder="старый пароль" type="password" />
        <input value={newPw} onChange={(e) => setNewPw(e.target.value)} placeholder="новый пароль" type="password" style={{ marginTop: 4 }} />
        <button className="btn" style={{ marginTop: 4 }} onClick={async () => { try { await api.profilePasswordChange(oldPw, newPw); setMsg("Пароль изменён"); } catch (e:any) { setMsg(e?.message); } }}>OK</button>
      </div>
      <div>
        <label className="small muted">Сменить email</label>
        <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="новый email" />
        <button className="btn" style={{ marginTop: 4 }} onClick={async () => { try { await api.profileEmailChange(email); setMsg("Код отправлен на email"); } catch (e:any) { setMsg(e?.message); } }}>Отправить</button>
        <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="код подтверждения" style={{ marginTop: 4 }} />
        <button className="btn" style={{ marginTop: 4 }} onClick={async () => { try { await api.profileEmailVerify(code); setMsg("Email изменён"); refresh(); } catch (e:any) { setMsg(e?.message); } }}>Подтвердить</button>
      </div>
      <div>
        <label className="small muted">Сменить аватар</label>
        <input type="file" accept="image/*" onChange={async (e) => {
          const f = e.target.files?.[0]; if (!f) return;
          const fd = new FormData(); fd.append("avatar", f);
          try {
            const base = (localStorage.getItem("anix_base") || "https://api-s.anixsekai.com/").replace(/\/?$/, "/");
            const token = localStorage.getItem("anix_token") || "";
            const u = new URL("profile/preference/avatar/edit", base);
            if (token) u.searchParams.set("token", token);
            const res = await fetch(u.toString(), { method: "POST", body: fd });
            const d = await res.json();
            setMsg(d?.code === 0 ? "Аватар обновлён" : (d?.error || "Ошибка"));
            refresh();
          } catch (err:any) { setMsg(err?.message); }
        }} />
      </div>
      <div>
        <label className="small muted">Удалить аккаунт</label>
        <button className="btn danger" onClick={async () => {
          if (!confirm("Удалить аккаунт?")) return;
          try { await api.profileDeletionRequest(); setMsg("Запрос отправлен"); } catch (e:any) { setMsg(e?.message); }
        }}>Запросить удаление</button>
        <button className="btn secondary" style={{ marginLeft: 6 }} onClick={async () => { try { await api.profileDeletionCancel(); setMsg("Отменено"); } catch (e:any) { setMsg(e?.message); } }}>Отменить</button>
      </div>
      {msg && <div className="muted small">{msg}</div>}
    </div>
  );
}

function Themes({ p, setP, refreshProfile }: { p: any; setP: (x:any)=>void; refreshProfile: ()=>Promise<void> }) {
  const [colors, setColors] = useState({ start: p.theme_gradient_start_color || "#7c5cff", end: p.theme_gradient_end_color || "#ff4d6d", angle: p.theme_gradient_angle || 135 });
  return (
    <div className="card">
      <div style={{ fontWeight: 700, marginBottom: 8 }}>Тема профиля</div>
      <label className="small muted">Начальный цвет</label>
      <input type="color" value={colors.start} onChange={(e) => setColors({ ...colors, start: e.target.value })} />
      <label className="small muted">Конечный цвет</label>
      <input type="color" value={colors.end} onChange={(e) => setColors({ ...colors, end: e.target.value })} />
      <label className="small muted">Угол {colors.angle}°</label>
      <input type="range" min={0} max={360} value={colors.angle} onChange={(e) => setColors({ ...colors, angle: +e.target.value })} />
      <button className="btn" style={{ marginTop: 8 }} onClick={async () => {
        try {
          await api.profileThemesEdit({
            theme_enabled: true,
            theme_gradient_start_color: colors.start,
            theme_gradient_end_color: colors.end,
            theme_gradient_angle: colors.angle,
          });
          await refreshProfile();
          alert("Тема сохранена");
        } catch (e:any) { alert(e?.message); }
      }}>Сохранить тему</button>
    </div>
  );
}
