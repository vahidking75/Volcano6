import type { VolcanoModel } from './modelProfiles';
import type { PromptFields, PromptFieldKey } from './promptSchema';

export type BrainAction = { field: PromptFieldKey; token: string; why: string };

export function analyzePrompt(model: VolcanoModel, fields: PromptFields, lint: string[]) {
  const reasons: string[] = [];
  const nextActions: BrainAction[] = [];

  const subject = (fields.subject ?? '').trim();
  const hasCamera = fields.camera.length > 0;
  const hasLighting = fields.lighting.length > 0;
  const hasStyle = fields.style.length > 0;
  const hasMood = fields.mood.length > 0;
  const hasColor = fields.color.length > 0;

  let score = 40;
  if (subject) score += 18; else reasons.push('Define the subject (who/what/where).');
  if (hasStyle) score += 10; else reasons.push('Add a style anchor (watercolor / film still / photoreal).');
  if (hasLighting) score += 10; else reasons.push('Add lighting to control form and mood.');
  if (hasCamera) score += 10; else reasons.push('Add camera/framing for composition control.');
  if (hasMood) score += 6;
  if (hasColor) score += 6;

  if (model === 'nano_banana_pro') {
    if (!hasCamera) nextActions.push({ field: 'camera', token: '35mm lens, shallow depth of field', why: 'Dense camera cues work well for NB Pro.' });
    if (!hasLighting) nextActions.push({ field: 'lighting', token: 'cinematic lighting, soft key light, rim light', why: 'Stronger light improves form.' });
  } else {
    if (!hasLighting) nextActions.push({ field: 'lighting', token: 'golden hour, soft natural light', why: 'Great default for Image Gen 1.5.' });
    if (!hasStyle) nextActions.push({ field: 'style', token: 'cinematic film still', why: 'A single style anchor improves consistency.' });
  }

  if (!hasMood) nextActions.push({ field: 'mood', token: 'moody atmosphere', why: 'Adds emotion and cohesion.' });
  if (!hasColor) nextActions.push({ field: 'color', token: 'warm palette, subtle teal shadows', why: 'Steers grading and vibe.' });
  if (fields.constraints.length === 0) nextActions.push({ field: 'constraints', token: 'no text, no watermark, clean composition', why: 'Reduces common artifacts.' });

  lint.slice(0, 4).forEach((w) => reasons.push(w));
  score = Math.max(0, Math.min(100, score));

  const seen = new Set<string>();
  const deduped = nextActions.filter((a) => {
    const k = (a.field + '|' + a.token).toLowerCase();
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });

  return { score, reasons: reasons.slice(0, 6), nextActions: deduped.slice(0, 14) };
}
