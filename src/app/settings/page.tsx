"use client";
import React, { useEffect, useState } from "react";
import { TopBar, BottomNav, Page, Loading, ErrBox } from "@/components/ui";
import { useStore } from "@/lib/store";
import { getBase, setBase, BASES } from "@/lib/api/client";
import Link from "next/link";

export default function Settings() {
  const { token, logout } = useStore();
  const [base, setBaseV] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => { setBaseV(getBase()); }, []);

  const saveBase = () => {
    setBase(base);
    setMsg("Сервер обновлён");
  };

  const clearData = () => {
    if (!confirm("Очистить локальные данные?")) return;
    try {
      localStorage.clear();
      setMsg("Локальные данные очищены");
      setTimeout(() => window.location.reload(), 500);
    } catch {}
  };

  return (
    <>
      <TopBar title="Настройки" />
      <Page>
        <div className="card" style={{ marginBottom: 10 }}>
          <div style={{ fontWeight: 700, marginBottom: 6 }}>Сервер API</div>
          <select value={base} onChange={(e) => setBaseV(e.target.value)} style={{ marginBottom: 6 }}>
            <option value={BASES.default}>Основной (api-s.anixsekai.com)</option>
            <option value={BASES.ru}>Резервный (api-s2.anixsekai.com)</option>
            <option value={BASES.ua}>UA (api.anixsekai.com)</option>
          </select>
          <button className="btn" onClick={saveBase}>Сохранить</button>
        </div>

        <div className="card" style={{ marginBottom: 10 }}>
          <div style={{ fontWeight: 700, marginBottom: 6 }}>Аккаунт</div>
          {token ? (
            <button className="btn danger" onClick={() => { logout(); window.location.href = "/anixart-web/"; }}>Выйти</button>
          ) : (
            <Link href="/auth" className="btn">Войти</Link>
          )}
        </div>

        <div className="card" style={{ marginBottom: 10 }}>
          <div style={{ fontWeight: 700, marginBottom: 6 }}>Данные</div>
          <button className="btn secondary" onClick={clearData}>Очистить кэш и данные</button>
        </div>

        <div className="card">
          <div style={{ fontWeight: 700, marginBottom: 6 }}>О приложении</div>
          <div className="muted small">Anixart Web · неофициальный клиент</div>
          <div className="muted small">API: {base}</div>
        </div>

        {msg && <div className="muted small" style={{ marginTop: 8 }}>{msg}</div>}
      </Page>
      <BottomNav />
    </>
  );
}