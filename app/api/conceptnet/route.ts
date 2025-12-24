import { NextResponse } from 'next/server';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get('q') ?? '').trim();
  if (!q) return NextResponse.json({ ok: true, edges: [] });

  const term = q.toLowerCase().replace(/\s+/g, '_');
  const url = `https://api.conceptnet.io/c/en/${term}?limit=25`;

  const r = await fetch(url, { headers: { accept: 'application/json' } });
  const data = await r.json();

  const edges = Array.isArray(data?.edges)
    ? data.edges.slice(0, 25).map((e: any) => ({
        rel: e?.rel?.label ?? '',
        start: e?.start?.label ?? '',
        end: e?.end?.label ?? '',
        weight: typeof e?.weight === 'number' ? e.weight : 0,
      }))
    : [];

  return NextResponse.json({ ok: true, edges });
}
