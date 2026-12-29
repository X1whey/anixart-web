"use client";
import React, { useEffect, useState } from "react";
import { TopBar, BottomNav, PosterCard, Row, Section, Loading, ErrBox, Empty } from "@/components/ui";
import { api } from "@/lib/api/client";
import { useStore } from "@/lib/store";
import { releaseTitle } from "@/lib/img";
import Link from "next/link";

export default function Home() {
  const { token, continueList, removeContinue } = useStore();
  const [data, setData] = useState<any>(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const [schedule, discover, types] = await Promise.allSettled([
          api.schedule(),
          api.discoverHub(),
          api.types(),
        ]);
        const sched = schedule.status === "fulfilled" ? schedule.value : null;
        const disc = discover.status === "fulfilled" ? discover.value : null;
        const topRes = await api.filterReleases(0, { sort: 1 }).catch(() => null);
        const newRes = await api.filterReleases(0, { sort: 2 }).catch(() => null);
        let feedRes: any = null, recsRes: any = null, watchingRes: any = null;
        if (token) {
          feedRes = await api.feedAll(0).catch(() => null);
          recsRes = await api.discoverRecommendations(0).catch(() => null);
          watchingRes = await api.discoverWatching(0).catch(() => null);
        }
        let collectionsRes: any = null, channelsRes: any = null;
        if (!token) {
          collectionsRes = await api.collectionHub().catch(() => null);
          channelsRes = await api.channelRecommendations(0).catch(() => null);
        }
        if (!alive) return;
        setData({ sched, disc, topRes, newRes, feedRes, recsRes, watchingRes, collectionsRes, channelsRes });
      } catch (e: any) { if (alive) setErr(e?.message || "Ошибка"); }
    })();
    return () => { alive = false; };
  }, [token]);

  if (err) return <><TopBar title="Anixart" /><ErrBox msg={err} /><BottomNav /></>;
  if (!data) return <><TopBar title="Anixart" /><Loading /><BottomNav /></>;

  const todayKey = ["sunday","monday","tuesday","wednesday","thursday","friday","saturday"][new Date().getDay()];
  const schedDay = data.sched?.[todayKey] || data.sched?.monday || [];

  return (
    <>
      <TopBar title="Anixart" right={token ? <Link href="/notifications" className="iconbtn">🔔</Link> : <Link href="/auth" className="btn">Войти</Link>} />
      <Page>
        {continueList.length > 0 && (
          <Section title="Продолжить просмотр">
            <div className="row">
              {continueList.map((r) => (
                <div key={r.id} style={{ position: "relative" }}>
                  <PosterCard r={r} />
                  <button onClick={() => removeContinue(r.id)} style={{ position: "absolute", top: 4, right: 4, background: "rgba(0,0,0,.6)", color: "#fff", borderRadius: 999, width: 24, height: 24, fontSize: 12 }}>✕</button>
                </div>
              ))}
            </div>
          </Section>
        )}

        {data.disc?.interesting?.length > 0 && (
          <Section title="Рекомендации">
            <div className="row">
              {data.disc.interesting.slice(0, 8).map((b: any) => (
                <Link key={b.id} href={b.action ? `/release/${b.action}` : "/"} style={{ flex: "0 0 260px" }}>
                  <div className="card" style={{ padding: 0, overflow: "hidden" }}>
                    <img src={b.image} alt={b.title} style={{ width: "100%", height: 120, objectFit: "cover" }} />
                    <div style={{ padding: 10 }}>
                      <div style={{ fontWeight: 700, fontSize: 14 }}>{b.title}</div>
                      <div className="muted small">{b.description}</div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </Section>
        )}

        {data.topRes?.content?.length > 0 && (
          <Row title="Топ" action={<Link href="/catalog?sort=1" className="muted small">Все →</Link>}>
            {data.topRes.content.slice(0, 12).map((r: any) => <PosterCard key={r.id} r={r} />)}
          </Row>
        )}
        {data.newRes?.content?.length > 0 && (
          <Row title="Новинки" action={<Link href="/catalog?sort=2" className="muted small">Все →</Link>}>
            {data.newRes.content.slice(0, 12).map((r: any) => <PosterCard key={r.id} r={r} />)}
          </Row>
        )}

        {token && data.feedRes?.content?.length > 0 && (
          <Section title="Лента">
            {data.feedRes.content.slice(0, 10).map((r: any, i: number) => (
              <Link key={i} href={r.release?.id ? `/release/${r.release.id}` : "#"} className="listitem">
                <PosterCard r={r.release || r} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600 }}>{releaseTitle(r.release || r)}</div>
                  <div className="muted small">{r.message || r.description || ""}</div>
                </div>
              </Link>
            ))}
          </Section>
        )}

        {token && data.recsRes?.content?.length > 0 && (
          <Row title="Рекомендации для вас">
            {data.recsRes.content.slice(0, 12).map((r: any) => <PosterCard key={r.id} r={r} />)}
          </Row>
        )}

        {token && data.watchingRes?.content?.length > 0 && (
          <Row title="Вы смотрите">
            {data.watchingRes.content.slice(0, 12).map((r: any) => <PosterCard key={r.id} r={r} />)}
          </Row>
        )}

        {!token && data.collectionsRes?.weekly?.length > 0 && (
          <Row title="Подборки недели">
            {data.collectionsRes.weekly.slice(0, 12).map((c: any) => (
              <Link key={c.id} href={`/collections/${c.id}`} className="poster">
                <img src={c.image || c.releases_preview?.[0]?.image} alt={c.title} style={{ width: 110, height: 165, objectFit: "cover", borderRadius: 10, background: "var(--card2)" }} />
                <div className="t">{c.title}</div>
              </Link>
            ))}
          </Row>
        )}

        {schedDay?.length > 0 && (
          <Row title="Расписание на сегодня">
            {schedDay.slice(0, 12).map((r: any) => <PosterCard key={r.id} r={r} />)}
          </Row>
        )}
      </Page>
      <BottomNav />
    </>
  );
}

function Page({ children }: { children: React.ReactNode }) { return <div className="container page">{children}<div style={{ height: 20 }} /></div>; }
