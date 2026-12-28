"use client";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { FullProfile, Release } from "./api/types";
import { api } from "./api/client";
import { setToken, getToken } from "./api/client";

interface Ctx {
  token: string | null;
  profile: FullProfile | null;
  ready: boolean;
  login: (t: string, p: FullProfile | null) => void;
  logout: () => void;
  refreshProfile: () => Promise<void>;
  continueList: Release[];
  trackContinue: (r: Release) => void;
  removeContinue: (id: number) => void;
}
const StoreCtx = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [token, setTok] = useState<string | null>(null);
  const [profile, setProfile] = useState<FullProfile | null>(null);
  const [ready, setReady] = useState(false);
  const [continueList, setContinueList] = useState<Release[]>([]);

  useEffect(() => {
    const t = getToken();
    setTok(t);
    try { setContinueList(JSON.parse(localStorage.getItem("anix_continue") || "[]")); } catch {}
    if (t) {
      api.profileInfo().then((d: any) => { if (d?.profile) setProfile(d.profile); }).catch(() => {}).finally(() => setReady(true));
    } else setReady(true);
  }, []);

  const login = useCallback((t: string, p: FullProfile | null) => {
    setToken(t); setTok(t); setProfile(p);
  }, []);
  const logout = useCallback(() => {
    setToken(null); setTok(null); setProfile(null);
  }, []);
  const refreshProfile = useCallback(async () => {
    try { const d: any = await api.profileInfo(); if (d?.profile) setProfile(d.profile); } catch {}
  }, []);
  const trackContinue = useCallback((r: Release) => {
    setContinueList((prev) => {
      const next = [r, ...prev.filter((x) => x.id !== r.id)].slice(0, 20);
      try { localStorage.setItem("anix_continue", JSON.stringify(next)); } catch {}
      return next;
    });
  }, []);
  const removeContinue = useCallback((id: number) => {
    setContinueList((prev) => {
      const next = prev.filter((x) => x.id !== id);
      try { localStorage.setItem("anix_continue", JSON.stringify(next)); } catch {}
      return next;
    });
  }, []);

  return (
    <StoreCtx.Provider value={{ token, profile, ready, login, logout, refreshProfile, continueList, trackContinue, removeContinue }}>
      {children}
    </StoreCtx.Provider>
  );
}

export function useStore() {
  const v = useContext(StoreCtx);
  if (!v) throw new Error("StoreProvider missing");
  return v;
}
export function useIsAuthed() { return !!useStore().token; }
