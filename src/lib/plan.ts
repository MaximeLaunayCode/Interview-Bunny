import { QUESTIONS, questionsFor } from '@/content/questions';
import type { CategoryId, Pain, Question, Role } from '@/content/types';
import type { Answer, Profile } from '@/store/app';

import { dayKey, seeded } from './dates';

const PAIN_TO_CATEGORY: Record<Pain, CategoryId[]> = {
  nerves: ['intro', 'closing'],
  ramble: ['behavioral', 'intro'],
  expectations: ['motivation', 'strengths'],
  stories: ['behavioral'],
  salary: ['salary'],
  language: ['intro', 'motivation'],
  questions: ['closing'],
};

export function bestScore(answers: Answer[], questionId: string): number | null {
  let best: number | null = null;
  for (const a of answers) if (a.questionId === questionId && (best === null || a.score > best)) best = a.score;
  return best;
}

/** Three questions a day: an opener, a story, and one tailored to the user's role or pains. */
export function todaysQuestions(profile: Profile, answers: Answer[], mastered: string[], date = new Date()): Question[] {
  const rand = seeded(`${dayKey(date)}-${profile.role}-${profile.goal}`);
  const pool = questionsFor(profile.role).filter((q) => !mastered.includes(q.id));
  const done = new Set(answers.filter((a) => dayKey(new Date(a.createdAt)) !== dayKey(date)).map((a) => a.questionId));
  const pick = (cands: Question[], taken: Question[]) => {
    const fresh = cands.filter((q) => !taken.includes(q));
    const unseen = fresh.filter((q) => !done.has(q.id));
    const list = unseen.length ? unseen : fresh;
    return list.length ? list[Math.floor(rand() * list.length)] : undefined;
  };
  const picks: Question[] = [];
  const opener = pick(pool.filter((q) => q.category === 'intro' || q.category === 'motivation'), picks);
  if (opener) picks.push(opener);
  const story = pick(pool.filter((q) => q.category === 'behavioral' || q.category === 'strengths'), picks);
  if (story) picks.push(story);
  const focusCats = new Set(profile.pains.flatMap((p) => PAIN_TO_CATEGORY[p]));
  const tailored =
    pick(pool.filter((q) => q.category === 'role'), picks) ??
    pick(pool.filter((q) => focusCats.has(q.category)), picks) ??
    pick(pool, picks);
  if (tailored) picks.push(tailored);
  return picks;
}

export function mockSet(role: Role | null, count: number, seed = Date.now().toString()): Question[] {
  const rand = seeded(seed);
  const pool = questionsFor(role);
  const byCat = (c: CategoryId) => pool.filter((q) => q.category === c);
  const shuffle = <T,>(arr: T[]) => [...arr].sort(() => rand() - 0.5);
  const order: CategoryId[] = ['intro', 'motivation', 'behavioral', role ? 'role' : 'strengths', 'strengths', 'behavioral', 'situational', 'closing'];
  const picked: Question[] = [];
  for (const cat of order) {
    if (picked.length >= count - 1) break;
    const q = shuffle(byCat(cat)).find((x) => !picked.includes(x));
    if (q) picked.push(q);
  }
  const closer = byCat('closing')[0];
  if (closer && !picked.includes(closer)) picked.push(closer);
  return picked.slice(0, count);
}

export function categoryProgress(answers: Answer[], role: Role | null) {
  const pool = questionsFor(role);
  const cats = new Map<CategoryId, { total: number; done: number }>();
  for (const q of pool) {
    const c = cats.get(q.category) ?? { total: 0, done: 0 };
    c.total++;
    if (answers.some((a) => a.questionId === q.id && a.score >= 55)) c.done++;
    cats.set(q.category, c);
  }
  return cats;
}

export function readiness(answers: Answer[], role: Role | null): number {
  const pool = questionsFor(role);
  if (!answers.length) return 0;
  let sum = 0;
  for (const q of pool) sum += bestScore(answers, q.id) ?? 0;
  // Readiness rewards both coverage and quality; it reaches 100 when every question scores 80+.
  return Math.min(100, Math.round((sum / (pool.length * 80)) * 100));
}

export const ALL_QUESTIONS = QUESTIONS;

/** Readiness shown in the UI: starts from the onboarding estimate and climbs toward 100 with practice. */
export function displayReadiness(profile: Profile, answers: Answer[]): number {
  const base = profile.readiness ?? 30;
  return Math.round(base + ((100 - base) * readiness(answers, profile.role)) / 100);
}
