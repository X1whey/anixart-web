"use client";
import React, { useEffect, useState } from "react";
import { TopBar, BottomNav, Page, Loading, ErrBox } from "@/components/ui";
import { api } from "@/lib/api/client";
import { useStore } from "@/lib/store";
import { useRouter } from "next/navigation";

export default function Auth() {
  const { login } = useStore();
  const router = useRouter();
  const [mode, setMode] = useState("signin");
  const [loginV, setLoginV] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [qr, setQr] = useState<any>(null);

  const doSignIn = async () => {
    setBusy(true); setErr(""); setMsg("");
    try {
      const d: any = await api.signIn(loginV, password);
      if (d?.code !== 0) throw new Error(d?.error || `Код ${d?.code}`);
      if (d.profileToken?.token) {
        login(d.profileToken.token, d.profile);
        router.push("/");
      } else setMsg("Вход выполнен, но токен не получен");
    } catch (e:any) { setErr(e?.message || "Ошибка"); }
    setBusy(false);
  };
  const doSignUp = async () => {
    setBusy(true); setErr(""); setMsg("");
    try {
      const d: any = await api.signUp(loginV, email, password);
      if (d?.code !== 0) throw new Error(d?.error || `Код ${d?.code}`);
      setMsg("Код отправлен. Введите код для подтверждения.");
      setMode("verify");
    } catch (e:any) { setErr(e?.message || "Ошибка"); }
    setBusy(false);
  };
  const doVerify = async () => {
    setBusy(true); setErr(""); setMsg("");
    try {
      const d: any = await api.verify(loginV, code);
      if (d?.code !== 0) throw new Error(d?.error || `Код ${d?.code}`);
      if (d.profileToken?.token) { login(d.profileToken.token, d.profile); router.push("/"); }
      else { setMsg("Подтверждено. Теперь войдите."); setMode("signin"); }
    } catch (e:any) { setErr(e?.message || "Ошибка"); }
    setBusy(false);
  };
  const doRestore = async () => {
    setBusy(true); setErr(""); setMsg("");
    try {
      const d: any = await api.restore(email);
      if (d?.code !== 0) throw new Error(d?.error || `Код ${d?.code}`);
      setMsg("Код отправлен на email");
      setMode("restoreVerify");
    } catch (e:any) { setErr(e?.message || "Ошибка"); }
    setBusy(false);
  };
  const doRestoreVerify = async () => {
    setBusy(true); setErr(""); setMsg("");
    try {
      const d: any = await api.restoreVerify(loginV, code, password);
      if (d?.code !== 0) throw new Error(d?.error || `Код ${d?.code}`);
      setMsg("Пароль изменён. Войдите.");
      setMode("signin");
    } catch (e:any) { setErr(e?.message || "Ошибка"); }
    setBusy(false);
  };
  const doQr = async () => {
    setBusy(true); setErr("");
    try {
      const d: any = await api.createQr();
      setQr(d);
      if (d?.key) {
        const poll = async () => {
          try {
            const s: any = await api.qrStatus(d.key);
            if (s?.code === 0 && s?.profileToken?.token) {
              login(s.profileToken.token, s.profile);
              router.push("/");
            }
          } catch {}
        };
        const iv = setInterval(poll, (d?.poll_interval || 3) * 1000);
        setTimeout(() => clearInterval(iv), (d?.expires_in || 600) * 1000);
      }
    } catch (e:any) { setErr(e?.message || "Ошибка"); }
    setBusy(false);
  };

  const checkLogin = async () => {
    try {
      const d: any = await api.checkLogin(loginV);
      setMsg(d?.available ? "Логин свободен" : `Занят. Варианты: ${(d?.suggested_logins || []).join(", ")}`);
    } catch (e:any) { setErr(e?.message); }
  };

  return (
    <>
      <TopBar title="Вход" />
      <Page>
        <div className="card">
          <div style={{ display: "flex", gap: 6, marginBottom: 12, flexWrap: "wrap" }}>
            {["signin","signup","verify","restore","restoreVerify","qr","social"].map((m) => (
              <button key={m} className={"chip " + (mode === m ? "on" : "")} onClick={() => setMode(m)}>
                {m === "signin" ? "Вход" : m === "signup" ? "Регистрация" : m === "verify" ? "Код" : m === "restore" ? "Восстановление" : m === "restoreVerify" ? "Новый пароль" : m === "qr" ? "QR" : "Соцсети"}
              </button>
            ))}
          </div>
          {err && <ErrBox msg={err} />}
          {msg && <div className="muted small" style={{ marginBottom: 8 }}>{msg}</div>}

          {(mode === "signin" || mode === "signup") && (
            <>
              <label className="small muted">Логин</label>
              <input value={loginV} onChange={(e) => setLoginV(e.target.value)} />
              <button className="btn secondary" style={{ marginTop: 4, marginBottom: 8 }} onClick={checkLogin}>Проверить логин</button>
              {mode === "signup" && (
                <>
                  <label className="small muted">Email</label>
                  <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" />
                </>
              )}
              <label className="small muted">Пароль</label>
              <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" />
              <button className="btn" style={{ width: "100%", marginTop: 10 }} disabled={busy} onClick={mode === "signin" ? doSignIn : doSignUp}>
                {mode === "signin" ? "Войти" : "Зарегистрироваться"}
              </button>
            </>
          )}

          {mode === "verify" && (
            <>
              <label className="small muted">Логин</label>
              <input value={loginV} onChange={(e) => setLoginV(e.target.value)} />
              <label className="small muted">Код</label>
              <input value={code} onChange={(e) => setCode(e.target.value)} />
              <button className="btn" style={{ width: "100%", marginTop: 10 }} disabled={busy} onClick={doVerify}>Подтвердить</button>
            </>
          )}

          {mode === "restore" && (
            <>
              <label className="small muted">Email</label>
              <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" />
              <button className="btn" style={{ width: "100%", marginTop: 10 }} disabled={busy} onClick={doRestore}>Отправить код</button>
            </>
          )}

          {mode === "restoreVerify" && (
            <>
              <label className="small muted">Логин</label>
              <input value={loginV} onChange={(e) => setLoginV(e.target.value)} />
              <label className="small muted">Код</label>
              <input value={code} onChange={(e) => setCode(e.target.value)} />
              <label className="small muted">Новый пароль</label>
              <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" />
              <button className="btn" style={{ width: "100%", marginTop: 10 }} disabled={busy} onClick={doRestoreVerify}>Сменить пароль</button>
            </>
          )}

          {mode === "qr" && (
            <>
              <button className="btn" onClick={doQr} disabled={busy}>Создать QR-сессию</button>
              {qr && (
                <div className="card" style={{ marginTop: 10 }}>
                  <div className="muted small">Код: {qr.key}</div>
                  <div style={{ fontSize: 28, fontWeight: 700, textAlign: "center", margin: "8px 0" }}>PIN: {qr.pin}</div>
                  <div className="muted small">Подтвердите вход в приложении Anixart (сканирование QR или ввод PIN). Сессия живёт {qr.expires_in}с.</div>
                  <div className="muted small">Секрет: {qr.secret}</div>
                </div>
              )}
            </>
          )}

          {mode === "social" && (
            <SocialLogin onLogin={(t,p) => { login(t,p); router.push("/"); }} />
          )}
        </div>
      </Page>
      <BottomNav />
    </>
  );
}

function SocialLogin({ onLogin }: { onLogin: (t: string, p: any) => void }) {
  const [provider, setProvider] = useState("vk");
  const [tokenV, setTokenV] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    setBusy(true); setErr("");
    try {
      const base = (localStorage.getItem("anix_base") || "https://api-s.anixsekai.com/").replace(/\/?$/, "/");
      const token = localStorage.getItem("anix_token") || "";
      const u = new URL("auth/" + provider, base);
      if (token) u.searchParams.set("token", token);
      const d = await fetch(u.toString(), { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ access_token: tokenV }) }).then((r) => r.json());
      if (d?.code !== 0) throw new Error(d?.error || `Код ${d?.code}`);
      if (d.profileToken?.token) onLogin(d.profileToken.token, d.profile);
      else setErr("Токен не получен");
    } catch (e:any) { setErr(e?.message || "Ошибка"); }
    setBusy(false);
  };
  return (
    <div>
      <div style={{ display: "flex", gap: 6, marginBottom: 8, flexWrap: "wrap" }}>
        {["vk","google","telegram","yandex"].map((p) => (
          <button key={p} className={"chip " + (provider === p ? "on" : "")} onClick={() => setProvider(p)}>{p}</button>
        ))}
      </div>
      <label className="small muted">Access token провайдера</label>
      <input value={tokenV} onChange={(e) => setTokenV(e.target.value)} />
      {err && <ErrBox msg={err} />}
      <button className="btn" style={{ width: "100%", marginTop: 10 }} disabled={busy || !tokenV} onClick={submit}>Войти</button>
    </div>
  );
}
