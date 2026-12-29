"use client";
import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { TopBar, BottomNav, Page, PosterCard, Loading, ErrBox, Stars, Tabs, Section, Empty } from "@/components/ui";
import { api } from "@/lib/api/client";
import { useStore } from "@/lib/store";
import { posterUrl, screenshotUrl, releaseTitle } from "@/lib/img";
import Comments from "@/components/comments";
import Link from "next/link";

export default function ReleasePage() {
  const params = useParams();
  const id = Number(params?.id);
  const router = useRouter();
  const { token, profile, trackContinue } = useStore();
  const [r, setR] = useState<any>(null);
  const [err, setErr] = useState("");
  const [tab, setTab] = useState("info");
  const [types, setTypes] = useState<any[]>([]);
  const [streams, setStreams] = useState<any[]>([]);
  const [episodes, setEpisodes] = useState<any[]>([]);
  const [selectedType, setSelectedType] = useState<number | null>(null);
  const [selectedSource, setSelectedSource] = useState<number | null>(null);
  const [platforms, setPlatforms] = useState<any[]>([]);
  const [yourVote, setYourVote] = useState<number>(0);
  const [inList, setInList] = useState<number | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const d: any = await api.releaseGet(id);
        if (!alive) return;
        const rel = d?.release || d;
        setR(rel);
        setYourVote(rel?.your_vote || 0);
        setInList(rel?.profile_list_status ?? null);
        trackContinue(rel);
        const t = await api.episodeTypes(id).catch(() => null);
        setTypes(t?.types || []);
        const sp = await api.releaseStreamingPlatform(id).catch(() => null);
        setPlatforms(sp?.content || sp?.platforms || []);
      } catch (e: any) { if (alive) setErr(e?.message || "Ошибка"); }
    })();
    return () => { alive = false; };
  }, [id]);

  const loadSources = async (tid: number, autoLoad = true) => {
    setSelectedType(tid); setSelectedSource(null); setEpisodes([]);
    const d: any = await api.episodeSources(id, tid).catch(() => null);
    const srcs = d?.sources || [];
    setStreams(srcs);
    if (autoLoad && srcs.length > 0) {
      const firstSrc = srcs[0];
      setSelectedSource(firstSrc.id);
      const ed: any = await api.episodeEpisodes(id, tid, firstSrc.id).catch(() => null);
      setEpisodes(ed?.episodes || []);
    }
  };
  const loadEpisodes = async (sid: number) => {
    setSelectedSource(sid);
    const tid = selectedType!;
    const d: any = await api.episodeEpisodes(id, tid, sid).catch(() => null);
    setEpisodes(d?.episodes || []);
  };

  useEffect(() => {
    if (types.length > 0 && !selectedType) {
      loadSources(types[0].id, true);
    }
  }, [types]);

  const vote = async (v: number) => {
    if (!token) return;
    try { await api.releaseVoteAdd(id, v); setYourVote(v); const d:any = await api.releaseGet(id); setR(d?.release||d); } catch {}
  };
  const toggleFavorite = async () => {
    if (!token) return;
    try {
      if (r?.is_favorite) await api.favoriteDelete(id); else await api.favoriteAdd(id);
      const d:any = await api.releaseGet(id); setR(d?.release||d);
    } catch {}
  };
  const addToList = async (status: number) => {
    if (!token) return;
    try {
      if (inList === status) { await api.profileListDelete(status, id); setInList(null); }
      else { await api.profileListAdd(status, id); setInList(status); }
    } catch {}
  };

  if (err) return <><TopBar title="Релиз" /><ErrBox msg={err} /><BottomNav /></>;
  if (!r) return <><TopBar title="Релиз" /><Loading /><BottomNav /></>;

  const img = posterUrl(r.image || r.poster);

  return (
    <>
      <TopBar title={releaseTitle(r)} right={token ? <button className="iconbtn" onClick={toggleFavorite}>{r.is_favorite ? "❤️" : "🤍"}</button> : null} />
      <Page>
        <div style={{ display: "flex", gap: 12 }}>
          {img && <img src={img} alt="" style={{ width: 120, height: 180, objectFit: "cover", borderRadius: 12, background: "var(--card2)" }} />}
          <div style={{ flex: 1 }}>
            <h2 style={{ margin: "0 0 6px", fontSize: 18 }}>{releaseTitle(r)}</h2>
            {r.title_original && <div className="muted small">{r.title_original}</div>}
            <div style={{ marginTop: 6, display: "flex", flexWrap: "wrap", gap: 4 }}>
              {r.category?.name && <span className="badge">{r.category.name}</span>}
              {r.status?.name && <span className="badge">{r.status.name}</span>}
              {r.year && <span className="badge">{r.year}</span>}
              {r.age_rating && <span className="badge">{r.age_rating}</span>}
            </div>
            <div style={{ marginTop: 8 }}>
              <Stars value={Math.round(r.grade || 0)} />
              <div className="muted small">{r.grade?.toFixed(2)} · {r.rating} оценок · {r.vote_count} голосов</div>
            </div>
            {token && (
              <div style={{ marginTop: 8 }}>
                <div className="muted small">Ваша оценка:</div>
                <Stars value={yourVote} onChange={vote} />
              </div>
            )}
          </div>
        </div>

        {r.genres && <div style={{ marginTop: 10 }} className="muted small">🎭 {r.genres}</div>}
        {r.description && <div style={{ marginTop: 10, lineHeight: 1.5 }}>{r.description}</div>}

        <Tabs items={[
          { key: "info", label: "Инфо" },
          { key: "episodes", label: "Эпизоды" },
          { key: "comments", label: `Комменты (${r.comments_count || 0})` },
        ]} value={tab} onChange={setTab} />

        {tab === "info" && (
          <div>
            <div className="grid2" style={{ gap: 8, marginTop: 10 }}>
              {r.country && <Info label="Страна" val={r.country} />}
              {r.studio && <Info label="Студия" val={r.studio} />}
              {r.director && <Info label="Режиссёр" val={r.director} />}
              {r.author && <Info label="Автор" val={r.author} />}
              {r.translators && <Info label="Переводчики" val={r.translators} />}
              {r.source && <Info label="Источник" val={r.source} />}
              {r.duration ? <Info label="Длительность" val={`${r.duration} мин`} /> : null}
              {r.season ? <Info label="Сезон" val={String(r.season)} /> : null}
              {r.episodes_released != null && <Info label="Эпизоды" val={`${r.episodes_released}/${r.episodes_total ?? "?"}`} />}
            </div>

            {token && (
              <div style={{ marginTop: 12 }}>
                <div className="muted small" style={{ marginBottom: 6 }}>Добавить в список:</div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {[{s:1,l:"Смотрю"},{s:2,l:"В планах"},{s:3,l:"Просмотрено"},{s:4,l:"Брошено"},{s:5,l:"Любимое"}].map((x) => (
                    <button key={x.s} className={"chip " + (inList === x.s ? "on" : "")} onClick={() => addToList(x.s)}>{x.l}</button>
                  ))}
                </div>
              </div>
            )}

            {platforms?.length > 0 && (
              <Section title="Где смотреть">
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {platforms.map((p:any, i:number) => (
                    <a key={i} href={p.url} target="_blank" rel="noreferrer" className="chip">{p.name || p.title || "Платформа"}</a>
                  ))}
                </div>
              </Section>
            )}

            {r.screenshot_images?.length > 0 && (
              <Section title="Скриншоты">
                <div className="row">
                  {r.screenshot_images.slice(0, 20).map((u: string, i: number) => (
                    <img key={i} src={u} alt="" style={{ height: 120, borderRadius: 8 }} />
                  ))}
                </div>
              </Section>
            )}
            {(!r.screenshot_images || r.screenshot_images.length === 0) && r.screenshots?.length > 0 && (
              <Section title="Скриншоты">
                <div className="row">
                  {r.screenshots.slice(0, 20).map((u: string, i: number) => (
                    <img key={i} src={screenshotUrl(u)!} alt="" style={{ height: 120, borderRadius: 8 }} />
                  ))}
                </div>
              </Section>
            )}

            {r.recommended_releases?.length > 0 && (
              <Section title="Рекомендуемое">
                <div className="row">{r.recommended_releases.slice(0, 12).map((x:any) => <PosterCard key={x.id} r={x} />)}</div>
              </Section>
            )}
            {r.related_releases?.length > 0 && (
              <Section title="Связанное">
                <div className="row">{r.related_releases.slice(0, 12).map((x:any) => <PosterCard key={x.id} r={x} />)}</div>
              </Section>
            )}
            {r.related && r.related.id && r.related.id > 0 && (
              <div style={{ marginTop: 10 }}>
                <Link href={`/release/${r.related.id}`} className="chip">Связь: {r.related.name_ru || r.related.name || r.related.id}</Link>
              </div>
            )}
          </div>
        )}

        {tab === "episodes" && (
          <div style={{ marginTop: 10 }}>
            <div style={{ marginBottom: 8, fontWeight: 700 }}>Озвучка</div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
              {types.map((t:any) => (
                <button key={t.id} className={"chip " + (selectedType === t.id ? "on" : "")} onClick={() => loadSources(t.id)}>
                  {t.icon && <img src={t.icon} alt="" style={{ width: 16, height: 16, borderRadius: 4, marginRight: 4, verticalAlign: "middle" }} />}
                  {t.name}
                </button>
              ))}
            </div>
            {streams.length > 0 && (
              <>
                <div style={{ marginBottom: 8, fontWeight: 700 }}>Источник</div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
                  {streams.map((s:any) => (
                    <button key={s.id} className={"chip " + (selectedSource === s.id ? "on" : "")} onClick={() => loadEpisodes(s.id)}>
                      {s.name} {s.is_download_disabled ? "" : "⬇"}
                    </button>
                  ))}
                </div>
              </>
            )}
            {episodes.length > 0 && (
              <div>
                {episodes.map((e:any) => (
                  <Link key={e.position} href={`/watch/${id}/${selectedSource}/${e.position}`} className="listitem">
                    <div style={{ width: 36, height: 36, borderRadius: 8, background: "var(--card2)", display: "grid", placeItems: "center", fontWeight: 700 }}>{e.position}</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600 }}>{e.name || `Серия ${e.position}`}</div>
                      <div className="muted small">{e.is_watched ? "✓ просмотрено" : ""} {e.is_filler ? "· филлер" : ""}</div>
                    </div>
                    <span className="muted">▶</span>
                  </Link>
                ))}
              </div>
            )}
            {types.length === 0 && !err && <Empty text="Нет доступных эпизодов" />}
          </div>
        )}

        {tab === "comments" && <Comments kind="release" targetId={id} />}
      </Page>
      <BottomNav />
    </>
  );
}

function Info({ label, val }: { label: string; val: string }) {
  return (
    <div className="card" style={{ padding: 8 }}>
      <div className="muted small">{label}</div>
      <div style={{ fontWeight: 600, fontSize: 13 }}>{val}</div>
    </div>
  );
}
