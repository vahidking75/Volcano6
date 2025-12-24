export type LearningMode = 'beginner' | 'intermediate' | 'pro';

export const LEARNING_MODE: Record<LearningMode, { lintStrictness: 'low'|'medium'|'high'; maxSuggestions: number }> = {
  beginner: { lintStrictness: 'low', maxSuggestions: 6 },
  intermediate: { lintStrictness: 'medium', maxSuggestions: 10 },
  pro: { lintStrictness: 'high', maxSuggestions: 14 },
};
