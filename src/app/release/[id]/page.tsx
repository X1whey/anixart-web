import Client from "./client";

const API = "https://api-s.anixsekai.com/";

async function idsFor(sort: number, pages: number): Promise<string[]> {
  const out: string[] = [];
  for (let p = 0; p < pages; p++) {
    try {
      const r = await fetch(`${API}filter/${p}`, {
        method: "POST",
        headers: { "content-type": "application/json", "user-agent": "Anixart/11.0" },
        body: JSON.stringify({ sort }),
      });
      const d: any = await r.json();
      for (const it of d?.content || []) if (it?.id) out.push(String(it.id));
    } catch {
      break;
    }
  }
  return out;
}

export async function generateStaticParams() {
  try {
    const [a, b] = await Promise.all([idsFor(1, 12), idsFor(2, 8)]);
    const all = Array.from(new Set([...a, ...b]));
    return [{ id: "0" }, ...all.map((id) => ({ id }))];
  } catch {
    return [{ id: "0" }];
  }
}

export default function Page() {
  return <Client />;
}
