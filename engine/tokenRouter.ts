import type { PromptFields, PromptFieldKey } from './promptSchema';

type Best = { k: PromptFieldKey; s: number } | null;

const RE: Record<PromptFieldKey, RegExp> = {
  subject: /\b(?!)/, // unused
  camera: /\b(35mm|50mm|85mm|macro|telephoto|wide[-\s]?angle|fisheye|bokeh|depth of field|dof|tilt[-\s]?shift|anamorphic|cinemascope|rule of thirds|f\/\d+(?:\.\d+)?)\b/i,
  lighting: /\b(cinematic lighting|soft light|hard light|rim light|backlight|key light|fill light|volumetric|god rays|neon|studio lighting|tungsten|daylight|golden hour)\b/i,
  composition: /\b(close[-\s]?up|wide shot|medium shot|overhead|top[-\s]?down|low angle|high angle|symmetrical|leading lines|centered|full body|headshot|portrait|landscape)\b/i,
  materials: /\b(leather|metal|chrome|glass|wood|stone|marble|fabric|silk|velvet|plastic|ceramic|rust|patina|wet|glossy|matte|translucent|subsurface)\b/i,
  style: /\b(photoreal|photorealistic|hyperreal|anime|manga|comic|pixel art|watercolor|oil painting|ink|sketch|concept art|film still|3d render|octane|unreal|blender)\b/i,
  mood: /\b(moody|dramatic|melancholic|whimsical|eerie|cozy|epic|dreamy|surreal|tense|calm|peaceful)\b/i,
  color: /\b(monochrome|duotone|pastel|muted|vibrant|teal and orange|warm palette|cool palette|high contrast|low saturation|crimson|cyan|magenta)\b/i,
  render: /\b(ultra[-\s]?detailed|high detail|4k|8k|hdr|ray tracing|film grain|cinematic grading|sharp focus)\b/i,
  constraints: /\b(no text|no watermark|no logo|no signature|clean background|isolated|transparent background|accurate anatomy)\b/i,
  negative: /\b(blurry|low quality|watermark|logo|text|extra fingers|bad anatomy|deformed|duplicate|artifact|jpeg artifacts)\b/i,
};

function scoreField(field: PromptFieldKey, token: string): number {
  const r = RE[field];
  return r ? (r.test(token) ? 1 : 0) : 0;
}

export function guessField(token: string): PromptFieldKey | null {
  const t = (token ?? '').trim();
  if (!t) return null;

  let best: Best = null;
  const keys: PromptFieldKey[] = ['camera','lighting','composition','materials','style','mood','color','render','constraints','negative'];
  keys.forEach((k) => {
    const s = scoreField(k, t);
    if (s > 0 && (!best || s > best.s)) best = { k, s };
  });
  if (best && best.s >= 0.8) return best.k;

  for (const k of keys) {
    if (RE[k].test(t)) return k;
  }
  return null;
}

export function addSmart(prev: PromptFields, token: string, forced?: PromptFieldKey): PromptFields {
  const t = (token ?? '').trim();
  if (!t) return prev;

  const target: PromptFieldKey = forced ?? guessField(t) ?? 'style';
  const next: PromptFields = { ...prev, [target]: [...prev[target]] } as any;

  const arr = [...(next[target] as string[])];
  const exists = arr.some((x) => x.toLowerCase() === t.toLowerCase());
  if (!exists) arr.push(t);
  (next as any)[target] = arr;
  return next;
}
