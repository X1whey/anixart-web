"use client";
import React, { useEffect, useState } from "react";
import { TopBar, BottomNav, Page, Loading, ErrBox, Empty } from "@/components/ui";
import { api } from "@/lib/api/client";
import { useStore } from "@/lib/store";
import Link from "next/link";

export default function Downloads() {
  const { token } = useStore();
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  useEffect(() => {
    let alive = true;
    (async () => {
      if (!token) { setLoading(false); return; }
      setLoading(true); setErr("");
      try {
        const h: any = await api.historyAll(0);
        const hist = h?.content || [];
        const out: any[] = [];
        await Promise.all(hist.slice(0, 10).map(async (hi: any) => {
          const r = hi.release || hi;
          try {
            const types: any = await api.episodeTypes(r.id);
            const t = (types?.types || [])[0];
            if (!t) return;
            const srcs: any = await api.episodeSources(r.id, t.id);
            const s = (srcs?.sources || [])[0];
            if (!s) return;
            const eps: any = await api.episodeEpisodes(r.id, t.id, s.id);
            const downloadable = (eps?.episodes || []).filter((e: any) => e.is_download_disabled === false);
            if (downloadable.length > 0) out.push({ release: r, type: t, source: s, episodes: downloadable });
          } catch {}
        }));
        if (!alive) return;
        setItems(out);
      } catch (e: any) { if (alive) setErr(e?.message || "Ошибка"); }
      if (alive) setLoading(false);
    })();
    return () => { alive = false; };
  }, [token]);

  const download = async (rid: number, sid: number, pos: number) => {
    try {
      window.open(`https://api-s.anixsekai.com/episode/target/${rid}/${sid}/${pos}?download=true&token=${localStorage.getItem("anix_token") || ""}`, "_blank");
    } catch (e: any) { alert(e?.message); }
  };

  return (
    <>
      <TopBar title="Загрузки" />
      <Page>
        {!token && <Empty text="Войдите, чтобы видеть загрузки" />}
        {token && (
          <>
            {err && <ErrBox msg={err} />}
            {loading ? <Loading /> : (
              <>
                {items.length === 0 && <Empty text="Нет доступных загрузок" />}
                {items.map((it: any, i: number) => (
                  <div key={i} className="card" style={{ marginBottom: 8 }}>
                    <Link href={`/release/${it.release.id}`} style={{ fontWeight: 600, fontSize: 13 }}>{it.release.title_ru || it.release.title_original}</Link>
                    <div className="muted small" style={{ marginBottom: 6 }}>{it.source.name} · {it.episodes.length} серий</div>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      {it.episodes.slice(0, 12).map((e: any) => (
                        <button key={e.position} className="btn secondary" style={{ padding: "4px 8px", fontSize: 11 }} onClick={() => download(it.release.id, it.source.id, e.position)}>
                          ⬇ {e.position}
                        </button>
                      ))}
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