"use client";
import React, { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { TopBar, BottomNav, Page, Loading, ErrBox } from "@/components/ui";
import { api } from "@/lib/api/client";
import { useStore } from "@/lib/store";
import { releaseTitle } from "@/lib/img";
import Link from "next/link";

export default function Watch() {
  const params = useParams();
  const qp = typeof window !== "undefined" ? new URLSearchParams(window.location.search) : new URLSearchParams();
  const rid = Number(qp.get("r")) || Number(params?.releaseId);
  const sid = Number(qp.get("s")) || Number(params?.sourceId);
  const pos = Number(qp.get("p")) || Number(params?.position);
  const router = useRouter();
  const { token, trackContinue } = useStore();
  const [ep, setEp] = useState<any>(null);
  const [err, setErr] = useState("");
  const [speed, setSpeed] = useState(1);
  const [episodes, setEpisodes] = useState<any[]>([]);
  const [showList, setShowList] = useState(false);
  const [storyboard, setStoryboard] = useState<any>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [quality, setQuality] = useState("");

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const d: any = await api.episodeTarget(rid, sid, pos);
        if (!alive) return;
        setEp(d?.episode || d);
        if (d?.episode?.release) trackContinue(d.episode.release);
        const types: any = await api.episodeTypes(rid).catch(() => null);
        let foundType: number | null = null;
        for (const t of types?.types || []) {
          const srcs: any = await api.episodeSources(rid, t.id).catch(() => null);
          if ((srcs?.sources || []).some((s: any) => s.id === sid)) { foundType = t.id; break; }
        }
        if (foundType) {
          const eps: any = await api.episodeEpisodes(rid, foundType, sid).catch(() => null);
          setEpisodes(eps?.episodes || []);
        }
        const sb: any = await api.episodeStoryboard(rid, sid, pos).catch(() => null);
        setStoryboard(sb?.storyboard || sb);
      } catch (e: any) { if (alive) setErr(e?.message || "Ошибка"); }
    })();
    return () => { alive = false; };
  }, [rid, sid, pos]);

  useEffect(() => {
    if (!ep?.url || ep.iframe) return;
    const m = ep.url.match(/\/(\d{3,4})p\//);
    if (m) setQuality(m[1] + "p");
    if (token) {
      api.episodeWatch(rid, sid, pos).catch(() => {});
      api.historyAdd(rid, sid, pos).catch(() => {});
    }
  }, [ep]);

  const seek = (delta: number) => {
    const v = videoRef.current; if (!v) return;
    v.currentTime = Math.min(v.duration || 0, Math.max(0, v.currentTime + delta));
  };
  const changeSpeed = (s: number) => {
    setSpeed(s);
    if (videoRef.current) videoRef.current.playbackRate = s;
  };
  const skipIntro = () => {
    const segs: any = ep?.segments || {};
    let end = 90;
    if (segs.intro_end) end = segs.intro_end;
    else if (segs.opening_end) end = segs.opening_end;
    const v = videoRef.current;
    if (v) v.currentTime = Math.min(v.duration || end, end);
  };
  const onEnded = () => {
    const idx = episodes.findIndex((e) => e.position === pos);
    const next = episodes[idx + 1];
    if (next) router.push(`/watch/${rid}/${sid}/${next.position}`);
  };

  const switchQuality = (q: string) => {
    const v = videoRef.current;
    const t = v?.currentTime || 0;
    const newUrl = ep.url.replace(/\/\d{3,4}p\//, `/${q}/`);
    if (v) { v.src = newUrl; v.currentTime = t; v.play().catch(() => {}); }
    setQuality(q);
  };

  if (err) return <><TopBar title="Плеер" /><ErrBox msg={err} /><BottomNav /></>;
  if (!ep) return <><TopBar title="Плеер" /><Loading /><BottomNav /></>;

  const isIframe = !!ep.iframe || /kodik/i.test(ep.url || "");
  // Kodik rejects the signed d/s/ip query that the API adds (500 "Error code: ds").
  // The plain embed URL works, so drop the query for Kodik links.
  const url = (ep.url || "").replace(/^(https?:\/\/[^/?]*kodik[^/?]*\/[^?]*)\?.*$/i, "$1");
  const playerType = detectPlayer(url);

  return (
    <>
      <TopBar title={ep.name || `Серия ${pos}`} right={<button className="iconbtn" onClick={() => setShowList(!showList)}>☰</button>} />
      <Page>
        <div className="player">
          {isIframe ? (
            <iframe src={url} allow="autoplay; fullscreen; encrypted-media; picture-in-picture" allowFullScreen referrerPolicy="no-referrer" />
          ) : (
            <video ref={videoRef} src={url} controls playsInline onEnded={onEnded} />
          )}
        </div>
        <div className="muted small" style={{ marginTop: 6 }}>Источник: {playerType} · {ep.source?.name || ""}</div>

        {!isIframe && (
          <div className="controls">
            <button className="btn secondary" onClick={() => seek(-10)}>⏪ 10</button>
            <button className="btn secondary" onClick={() => seek(10)}>10 ⏩</button>
            <button className="btn secondary" onClick={skipIntro}>Скип интро</button>
            <select value={speed} onChange={(e) => changeSpeed(+e.target.value)}>
              {[0.5,0.75,1,1.25,1.5,2].map((s) => <option key={s} value={s}>{s}x</option>)}
            </select>
            {quality && (
              <select value={quality} onChange={(e) => switchQuality(e.target.value)}>
                {["360p","480p","720p","1080p"].map((q) => <option key={q} value={q}>{q}</option>)}
              </select>
            )}
          </div>
        )}
        {isIframe && (
          <div className="controls">
            <button className="btn secondary" onClick={skipIntro}>Скип интро (+90с)</button>
            <a className="btn secondary" href={url} target="_blank" rel="noreferrer">Открыть плеер</a>
          </div>
        )}

        {storyboard && (storyboard.items || storyboard.urls) && (
          <div className="section"><h2>Превью</h2>
            <div className="row">
              {(storyboard.items || storyboard.urls || []).slice(0, 20).map((it: any, i: number) => (
                <img key={i} src={typeof it === "string" ? it : it.url} alt="" style={{ height: 60, borderRadius: 6 }} />
              ))}
            </div>
          </div>
        )}

        {ep.is_download_disabled === false && (
          <div style={{ marginTop: 10 }}>
            <a className="btn secondary" href={`${url}${url.includes("?") ? "&" : "?"}download=1`} target="_blank" rel="noreferrer">⬇ Скачать</a>
          </div>
        )}

        <div className="section"><h2>Серии</h2>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {episodes.map((e:any) => (
              <Link key={e.position} href={`/watch/${rid}/${sid}/${e.position}`} className={"chip " + (e.position === pos ? "on" : "")}>{e.position}</Link>
            ))}
          </div>
        </div>

        {episodes.length > 0 && (
          <button className="btn" style={{ width: "100%" }} onClick={() => {
            const idx = episodes.findIndex((e) => e.position === pos);
            const next = episodes[idx + 1];
            if (next) router.push(`/watch/${rid}/${sid}/${next.position}`);
          }}>Следующая серия →</button>
        )}
      </Page>
      {showList && (
        <div className="sheet" onClick={() => setShowList(false)}>
          <div className="panel" onClick={(e) => e.stopPropagation()}>
            <h3>Серии</h3>
            {episodes.map((e:any) => (
              <Link key={e.position} href={`/watch/${rid}/${sid}/${e.position}`} className="listitem" onClick={() => setShowList(false)}>
                <span style={{ fontWeight: 700 }}>{e.position}</span>
                <span style={{ flex: 1 }}>{e.name || `Серия ${e.position}`}</span>
                {e.is_watched && <span className="muted">✓</span>}
              </Link>
            ))}
          </div>
        </div>
      )}
      <BottomNav />
    </>
  );
}

function detectPlayer(url: string): string {
  if (!url) return "unknown";
  const h = url.toLowerCase();
  if (h.includes("kodik")) return "Kodik";
  if (h.includes("anilibria")) return "AniLibria";
  if (h.includes("vk.com") || h.includes("vkvideo")) return "VK Video";
  if (h.includes("rutube")) return "Rutube";
  if (h.includes("sibnet")) return "Sibnet";
  if (h.includes("ok.ru")) return "OK.ru";
  if (h.includes("mail.ru")) return "Mail.ru";
  if (h.includes("myvi")) return "MyVi";
  if (h.includes("studiomir")) return "StudioMir";
  if (h.includes("torlook")) return "TorLook";
  if (h.includes("sovetromantica")) return "SovetRomantica";
  if (h.includes("m3u8")) return "HLS";
  return "Direct";
}
