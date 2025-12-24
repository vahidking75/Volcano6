import { NextResponse } from 'next/server';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get('q') ?? '').trim();
  if (!q) return NextResponse.json({ ok: true, words: [] });

  const url = new URL('https://api.datamuse.com/words');
  url.searchParams.set('ml', q);
  url.searchParams.set('max', '24');

  const r = await fetch(url.toString(), { headers: { accept: 'application/json' } });
  const data = await r.json();
  const words = Array.isArray(data) ? data.map((x: any) => x.word).filter(Boolean) : [];
  return NextResponse.json({ ok: true, words });
}
