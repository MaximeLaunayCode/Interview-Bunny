export type Lang = 'en' | 'fr';
export type Localized = { en: string; fr: string };

export type Goal = 'first-job' | 'switch' | 'promotion' | 'scheduled' | 'second-language' | 'sharpen';
export type Role =
  | 'tech'
  | 'product'
  | 'design'
  | 'marketing'
  | 'sales'
  | 'finance'
  | 'ops'
  | 'health'
  | 'education'
  | 'other';
export type Level = 'student' | 'junior' | 'mid' | 'senior' | 'lead';
export type Pain = 'nerves' | 'ramble' | 'expectations' | 'stories' | 'salary' | 'language' | 'questions';

export type CategoryId = 'intro' | 'motivation' | 'behavioral' | 'strengths' | 'situational' | 'role' | 'salary' | 'closing';
export type Structure = 'star' | 'ppf' | 'list' | 'free';

export type Question = {
  id: string;
  category: CategoryId;
  level: 1 | 2 | 3;
  structure: Structure;
  text: Localized;
  why: Localized;
  tips: Localized[];
  keys: { en: string[]; fr: string[] };
  roles?: Role[];
  sample?: Localized;
};
