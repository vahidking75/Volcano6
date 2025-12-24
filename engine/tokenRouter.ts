import type { PromptFields, PromptFieldKey } from './promptSchema';

type Best = { k: PromptFieldKey; s: number } | null;

/**
 * Token router
 *  - "Guess" which prompt field a token belongs to (camera/lighting/style/etc.)
 *  - Used when user pastes/collects words from online tools and we need sane placement.
 *
 * Keep it conservative: if we aren't confident, default to 'style' at callsite.
 */
const RE: Record<PromptFieldKey, RegExp> = {
  subject: /\b(?!)/, // not used for routing lists
  composition: /\b(close[-\s]?up|wide shot|medium shot|overhead|bird'?s[-\s]?eye|low angle|high angle|rule of thirds|symmetr(?:ic|y)|leading lines|center(?:ed)?|full body|headshot|portrait|landscape|panorama|macro composition)\b/i,
  camera: /\b(\d{2,3}mm|anamorphic|cinemascope|tilt[-\s]?shift|bokeh|shallow depth of field|deep focus|telephoto|wide[-\s]?angle|fisheye|macro lens|f\/\d+(?:\.\d+)?)\b/i,
  lighting: /\b(cinematic lighting|soft light|hard light|rim light|backlight|key light|fill light|volumetric|god rays|neon|studio lighting|tungsten|daylight|golden hour|blue hour|moonlight|bounce light)\b/i,
  materials: /\b(leather|metal|chrome|brass|gold|silver|glass|crystal|wood|stone|marble|concrete|fabric|silk|velvet|denim|paper|ceramic|rust|patina|wet|glossy|matte|translucent|subsurface|sss)\b/i,
  style: /\b(photoreal|photorealistic|hyperreal|anime|manga|comic|watercolor|oil painting|ink|sketch|pixel art|isometric|minimalist|baroque|art nouveau|cyberpunk|steampunk|concept art|film still|3d render|octane|unreal|blender|illustration)\b/i,
  mood: /\b(moody|dramatic|melancholic|whimsical|eerie|cozy|epic|dreamy|surreal|tense|calm|peaceful|ominous|romantic|nostalgic|playful)\b/i,
  color: /\b(monochrome|duotone|pastel|muted|vibrant|teal and orange|warm palette|cool palette|high contrast|low saturation|crimson|scarlet|cyan|magenta|golden|sepia)\b/i,
  render: /\b(ultra[-\s]?detailed|high detail|4k|8k|hdr|ray tracing|film grain|cinematic grading|sharp focus|soft focus|high dynamic range)\b/i,
  constraints: /\b(no text|no watermark|no logo|no signature|clean background|isolated|transparent background|accurate anatomy|no border)\b/i,
  negative: /\b(blurry|low quality|watermark|logo|text|extra (?:fingers|limbs)|bad anatomy|deformed|duplicate|artifact|jpeg artifacts|oversaturated|underexposed|overexposed)\b/i,
};

function scoreField(field: PromptFieldKey, token: string): number {
  const r = RE[field];
  if (!r) return 0;
  return r.test(token) ? 1 : 0;
}

/**
 * Guess best field for a token.
 * Returns null if not confident.
 */
export function guessField(token: string): PromptFieldKey | null {
  const t = (token ?? '').trim();
  if (!t) return null;

  const keys = [
    'camera',
    'lighting',
    'composition',
    'materials',
    'style',
    'mood',
    'color',
    'render',
    'constraints',
    'negative',
  ] as const satisfies readonly PromptFieldKey[];

  let best: Best = null;

  for (const k of keys) {
    const s = scoreField(k, t);
    if (s > 0 && (best === null || s > best.s)) best = { k, s };
  }

  if (best !== null && best.s >= 0.8) return best.k;

  for (const k of keys) {
    if (RE[k].test(t)) return k;
  }

  return null;
}

export function addSmart(prev: PromptFields, token: string, forced?: PromptFieldKey): PromptFields {
  const t = (token ?? '').trim();
  if (!t) return prev;

  const target: PromptFieldKey = forced ?? guessField(t) ?? 'style';
  const next: PromptFields = { ...prev, [target]: [...(prev as any)[target]] } as any;

  if (target === 'subject') {
    const current = (prev.subject ?? '').trim();
    (next as any).subject = current ? `${current}, ${t}` : t;
    return next;
  }

  const arr = [...(next[target] as string[])];
  const exists = arr.some((x) => x.toLowerCase() === t.toLowerCase());
  if (!exists) arr.push(t);
  (next as any)[target] = arr;

  return next;
    }
