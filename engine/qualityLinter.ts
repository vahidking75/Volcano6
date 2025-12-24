import type { VolcanoModel } from './modelProfiles';
import type { PromptFields } from './promptSchema';

export function lintFromFields(_model: VolcanoModel, fields: PromptFields, strictness: 'low'|'medium'|'high'): string[] {
  const warns: string[] = [];
  const subject = (fields.subject ?? '').trim();
  if (!subject) warns.push('Add a clear subject (what should the image show?).');

  const hasCamera = fields.camera.length > 0;
  const hasLighting = fields.lighting.length > 0;
  const hasStyle = fields.style.length > 0;

  if (strictness === 'low') {
    if (!hasStyle) warns.push('Add a style hint (e.g., watercolor, photoreal, film still).');
  } else {
    if (!hasLighting) warns.push('Add lighting (e.g., golden hour, soft studio light).');
    if (!hasCamera) warns.push('Add camera/framing (e.g., 35mm lens, close-up, wide shot).');
  }

  if (strictness === 'high') {
    if (fields.constraints.length === 0) warns.push('Add constraints (e.g., no text, clean background, accurate anatomy).');
    if (fields.negative.length === 0) warns.push('Add negatives (e.g., blurry, watermark, extra fingers).');
  }
  return warns;
}
