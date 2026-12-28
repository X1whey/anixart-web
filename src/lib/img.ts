export function posterUrl(p?: string | null): string | null {
  if (!p) return null;
  if (p.startsWith("http")) return p;
  return `https://s.anixmirai.com/posters/${p}.jpg`;
}
export function avatarUrl(p?: string | null): string | null {
  if (!p) return null;
  if (p.startsWith("http")) return p;
  return `https://s.anixmirai.com/avatars/${p}`;
}
export function screenshotUrl(p?: string | null): string | null {
  if (!p) return null;
  if (p.startsWith("http")) return p;
  return `https://s.anixmirai.com/screenshots/${p}.jpg`;
}
export function coverUrl(p?: string | null): string | null {
  if (!p) return null;
  if (p.startsWith("http")) return p;
  return p;
}
export function releaseTitle(r: any): string {
  return r?.title_ru || r?.title_original || r?.name || "Без названия";
}
