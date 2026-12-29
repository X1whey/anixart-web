"use client";
import React, { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { Avatar, Empty } from "@/components/ui";
import { api } from "@/lib/api/client";

type Kind = "release" | "article" | "collection";

export default function Comments({ kind, targetId }: { kind: Kind; targetId: number }) {
  const { token } = useStore();
  const [list, setList] = useState<any[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [text, setText] = useState("");
  const [replyTo, setReplyTo] = useState<number | null>(null);
  const [editing, setEditing] = useState<number | null>(null);
  const [editText, setEditText] = useState("");

  const load = async (p = 0) => {
    setLoading(true); setErr("");
    try {
      let d: any;
      if (kind === "release") d = await api.releaseComments(targetId, p);
      else if (kind === "article") d = await api.articleComments(targetId, p);
      else d = await api.collectionComments(targetId, p);
      setList(p === 0 ? (d?.content || []) : [...list, ...(d?.content || [])]);
      setTotalPages(d?.total_page_count ?? 1);
      setPage(p);
    } catch (e: any) { setErr(e?.message || "Ошибка"); }
    setLoading(false);
  };
  useEffect(() => { load(0); }, [kind, targetId]);

  const add = async () => {
    if (!text.trim()) return;
    try {
      if (kind === "release") await api.releaseCommentAdd(targetId, text.trim());
      else if (kind === "article") await api.articleCommentAdd(targetId, text.trim());
      else await api.collectionCommentAdd(targetId, text.trim());
      setText(""); load(0);
    } catch (e: any) { setErr(e?.message || "Ошибка"); }
  };
  const vote = async (cid: number, v: number) => {
    try {
      if (kind === "release") await api.releaseCommentVote(cid, v);
      setText("");
      load(page);
    } catch (e: any) { setErr(e?.message || "Ошибка"); }
  };
  const remove = async (cid: number) => {
    try {
      if (kind === "release") await api.releaseCommentDelete(cid);
      load(0);
    } catch (e: any) { setErr(e?.message || "Ошибка"); }
  };
  const saveEdit = async (cid: number) => {
    try {
      if (kind === "release") await api.releaseCommentEdit(cid, editText);
      setEditing(null); load(page);
    } catch (e: any) { setErr(e?.message || "Ошибка"); }
  };

  const loadReplies = async (cid: number) => {
    try {
      const d = await api.releaseCommentReplies(cid, 0);
      setList((prev) => prev.map((c) => c.id === cid ? { ...c, _replies: d?.content || [] } : c));
    } catch {}
  };

  return (
    <div>
      {err && <div className="err" style={{ marginBottom: 8 }}>{err}</div>}
      {token && (
        <div style={{ marginBottom: 12 }}>
          <textarea rows={3} placeholder="Написать комментарий..." value={text} onChange={(e) => setText(e.target.value)} />
          <div style={{ marginTop: 6, display: "flex", gap: 8 }}>
            <button className="btn" onClick={add}>Отправить</button>
          </div>
        </div>
      )}
      {!token && <div className="muted" style={{ marginBottom: 12 }}>Войдите, чтобы комментировать.</div>}
      {loading && <div className="skeleton" />}
      {list.map((c) => (
        <div key={c.id} className="comment">
          <div className="meta">
            <Avatar src={c.profile?.avatar} size={28} />
            <span>{c.profile?.login}</span>
            <span>{new Date((c.timestamp || 0) * 1000).toLocaleDateString("ru")}</span>
            {c.is_edited && <span>(ред.)</span>}
          </div>
          {editing === c.id ? (
            <div>
              <textarea rows={2} value={editText} onChange={(e) => setEditText(e.target.value)} />
              <div style={{ marginTop: 4, display: "flex", gap: 8 }}>
                <button className="btn" onClick={() => saveEdit(c.id)}>Сохранить</button>
                <button className="btn secondary" onClick={() => setEditing(null)}>Отмена</button>
              </div>
            </div>
          ) : (
            <div className="msg">{c.message}</div>
          )}
          <div className="actions">
            <button onClick={() => vote(c.id, 1)}>▲ {c.vote_count ?? c.likes_count ?? 0}</button>
            <button onClick={() => vote(c.id, -1)}>▼</button>
            {c.reply_count ? <button onClick={() => loadReplies(c.id)}>Ответы ({c.reply_count})</button> : null}
            {token && c.profile?.id && (
              <>
                <button onClick={() => { setEditing(c.id); setEditText(c.message); }}>Ред.</button>
                <button onClick={() => remove(c.id)}>Удалить</button>
              </>
            )}
          </div>
          {c._replies && (
            <div className="replies">
              {c._replies.map((r: any) => (
                <div key={r.id} className="comment">
                  <div className="meta">
                    <Avatar src={r.profile?.avatar} size={24} />
                    <span>{r.profile?.login}</span>
                  </div>
                  <div className="msg">{r.message}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
      {!loading && list.length === 0 && <Empty text="Комментариев пока нет" />}
      {page + 1 < totalPages && (
        <button className="btn secondary" style={{ marginTop: 10 }} onClick={() => load(page + 1)}>Загрузить ещё</button>
      )}
    </div>
  );
}
