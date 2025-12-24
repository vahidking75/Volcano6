export type PromptFieldKey =
  | 'subject'
  | 'composition'
  | 'camera'
  | 'lighting'
  | 'materials'
  | 'style'
  | 'mood'
  | 'color'
  | 'render'
  | 'constraints'
  | 'negative';

export type PromptFields = {
  subject: string;
  composition: string[];
  camera: string[];
  lighting: string[];
  materials: string[];
  style: string[];
  mood: string[];
  color: string[];
  render: string[];
  constraints: string[];
  negative: string[];
};

export const EMPTY_FIELDS: PromptFields = {
  subject: '',
  composition: [],
  camera: [],
  lighting: [],
  materials: [],
  style: [],
  mood: [],
  color: [],
  render: [],
  constraints: [],
  negative: [],
};

export const FIELD_LABEL: Record<PromptFieldKey, string> = {
  subject: 'Subject',
  composition: 'Composition',
  camera: 'Camera',
  lighting: 'Lighting',
  materials: 'Materials',
  style: 'Style',
  mood: 'Mood',
  color: 'Color',
  render: 'Render',
  constraints: 'Constraints',
  negative: 'Negative',
};
