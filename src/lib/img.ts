// All external media (posters, avatars, screenshots) goes through an image proxy so it
// loads on networks where the anixmirai CDN is blocked or slow.
const PROXY = "https://images.weserv.nl/?url=";

export function proxied(u?: string | null): string | null {
  if (!u) return null;
  const s = String(u).trim();
  if (!s) return null;
  if (s.includes("images.weserv.nl")) return s;
  const full = s.startsWith("http") ? s : "https://" + s.replace(/^\/\//, "");
  return PROXY + encodeURIComponent(full);
}

export function posterUrl(p?: string | null): string | null {
  if (!p) return null;
  if (p.startsWith("http")) return proxied(p);
  return proxied(`https://s.anixmirai.com/posters/${p}.jpg`);
}
export function avatarUrl(p?: string | null): string | null {
  if (!p) return null;
  if (p.startsWith("http")) return proxied(p);
  return proxied(`https://s.anixmirai.com/avatars/${p}`);
}
export function screenshotUrl(p?: string | null): string | null {
  if (!p) return null;
  if (p.startsWith("http")) return proxied(p);
  return proxied(`https://s.anixmirai.com/screenshots/${p}.jpg`);
}
export function coverUrl(p?: string | null): string | null {
  if (!p) return null;
  if (p.startsWith("http")) return proxied(p);
  return proxied(p);
}
export function releaseTitle(r: any): string {
  return r?.title_ru || r?.title_original || r?.name || "Без названия";
}
