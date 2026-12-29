"use client";
import React, { useEffect, useState } from "react";
import { TopBar, BottomNav, PosterCard, Page, Loading, ErrBox, Chip, Tabs, Empty } from "@/components/ui";
import { api } from "@/lib/api/client";
import { useStore } from "@/lib/store";
import Link from "next/link";

const GENRES = ["комедия","драма","романтика","экшен","фэнтези","приключения","повседневность","школа","сверхъестественное","мистика","ужасы","психология","детектив","фантастика","космос","меха","военное","исторический","спорт","музыка","магия","гарем","этти","сёнэн","сэйнэн","сёдзе","дзёсей","кодомо","вампиры","самураи","мафия","тайна","работа","кулинария","паропанк","медицина"];
const SORTS = [{k:0,l:"По умолчанию"},{k:1,l:"По рейтингу"},{k:2,l:"По новизне"},{k:3,l:"По популярности"},{k:4,l:"По дате выхода"}];
const STATUSES = [{id:1,name:"Вышел"},{id:2,name:"Выходит"},{id:3,name:"Анонс"}];
const CATEGORIES = ["Сериал","Фильм","OVA","ONA","Спешл","Клип"];

export default function Catalog() {
  const { token } = useStore();
  const [genres, setGenres] = useState<string[]>([]);
  const [yearFrom, setYearFrom] = useState("");
  const [yearTo, setYearTo] = useState("");
  const [statuses, setStatuses] = useState<number[]>([]);
  const [category, setCategory] = useState("");
  const [voiceIds, setVoiceIds] = useState<number[]>([]);
  const [sort, setSort] = useState(0);
  const [minGrade, setMinGrade] = useState(0);
  const [types, setTypes] = useState<any[]>([]);
  const [page, setPage] = useState(0);
  const [items, setItems] = useState<any[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [showFilters, setShowFilters] = useState(true);

  useEffect(() => { api.types().then((d:any)=>setTypes(d?.types||[])).catch(()=>{}); }, []);

  const load = async (p = 0) => {
    setLoading(true); setErr("");
    try {
      const body: any = { sort };
      if (genres.length) body.genres = genres;
      if (statuses.length) body.statuses = statuses;
      if (yearFrom || yearTo) {
        const ys: string[] = [];
        const from = yearFrom ? +yearFrom : 1960;
        const to = yearTo ? +yearTo : new Date().getFullYear() + 1;
        for (let y = from; y <= to; y++) ys.push(String(y));
        body.years = ys;
      }
      if (voiceIds.length) body.types = voiceIds;
      const d: any = await api.filterReleases(p, body);
      let content = d?.content || [];
      if (category) content = content.filter((r:any) => r.category?.name === category);
      if (minGrade > 0) content = content.filter((r:any) => (r.grade || 0) >= minGrade);
      setItems(p === 0 ? content : [...items, ...content]);
      setTotalPages(d?.total_page_count ?? 1);
      setPage(p);
    } catch (e:any) { setErr(e?.message || "Ошибка"); }
    setLoading(false);
  };
  useEffect(() => { load(0); }, []);

  const apply = () => load(0);

  return (
    <>
      <TopBar title="Каталог" right={<button className="iconbtn" onClick={()=>setShowFilters(!showFilters)}>⚙️</button>} />
      <Page>
        {showFilters && (
          <div className="card" style={{ marginBottom: 12 }}>
            <div style={{ fontWeight: 700, marginBottom: 8 }}>Жанры</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
              {GENRES.map((g) => (
                <Chip key={g} on={genres.includes(g)} onClick={() => setGenres(genres.includes(g) ? genres.filter(x=>x!==g) : [...genres,g])}>{g}</Chip>
              ))}
            </div>
            <div className="grid2" style={{ marginBottom: 10 }}>
              <div><label className="small muted">Год от</label><input type="number" value={yearFrom} onChange={(e)=>setYearFrom(e.target.value)} placeholder="1960" /></div>
              <div><label className="small muted">Год до</label><input type="number" value={yearTo} onChange={(e)=>setYearTo(e.target.value)} placeholder="2026" /></div>
            </div>
            <div style={{ fontWeight: 700, marginBottom: 6 }}>Статус</div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
              {STATUSES.map((s) => (
                <Chip key={s.id} on={statuses.includes(s.id)} onClick={() => setStatuses(statuses.includes(s.id) ? statuses.filter(x=>x!==s.id) : [...statuses,s.id])}>{s.name}</Chip>
              ))}
            </div>
            <div style={{ fontWeight: 700, marginBottom: 6 }}>Тип</div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
              {CATEGORIES.map((c) => (
                <Chip key={c} on={category === c} onClick={() => setCategory(category === c ? "" : c)}>{c}</Chip>
              ))}
            </div>
            <div style={{ fontWeight: 700, marginBottom: 6 }}>Озвучка</div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
              {types.slice(0, 40).map((t:any) => (
                <Chip key={t.id} on={voiceIds.includes(t.id)} onClick={() => setVoiceIds(voiceIds.includes(t.id) ? voiceIds.filter(x=>x!==t.id) : [...voiceIds,t.id])}>{t.name}</Chip>
              ))}
            </div>
            <div style={{ fontWeight: 700, marginBottom: 6 }}>Рейтинг от</div>
            <div style={{ display: "flex", gap: 6, marginBottom: 10 }}>
              {[0,3,3.5,4,4.5].map((g) => <Chip key={g} on={minGrade === g} onClick={()=>setMinGrade(g)}>{g === 0 ? "Любой" : g+"+"}</Chip>)}
            </div>
            <div style={{ fontWeight: 700, marginBottom: 6 }}>Сортировка</div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
              {SORTS.map((s) => <Chip key={s.k} on={sort === s.k} onClick={()=>setSort(s.k)}>{s.l}</Chip>)}
            </div>
            <button className="btn" onClick={apply} style={{ width: "100%" }}>Применить</button>
          </div>
        )}
        {err && <ErrBox msg={err} />}
        {loading && items.length === 0 ? <Loading /> : (
          <>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 8 }}>
              {items.map((r:any) => (
                <Link key={r.id} href={`/release/${r.id}`}>
                  <img src={r.image} alt="" style={{ width: "100%", aspectRatio: "2/3", objectFit: "cover", borderRadius: 10, background: "var(--card2)" }} />
                  <div className="small" style={{ marginTop: 4, lineHeight: 1.2 }}>{r.title_ru || r.title_original}</div>
                </Link>
              ))}
            </div>
            {!loading && items.length === 0 && <Empty text="Ничего не найдено" />}
            {page + 1 < totalPages && (
              <button className="btn secondary" style={{ width: "100%", marginTop: 12 }} onClick={() => load(page + 1)} disabled={loading}>Загрузить ещё</button>
            )}
          </>
        )}
      </Page>
      <BottomNav />
    </>
  );
}
