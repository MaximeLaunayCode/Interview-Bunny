import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { TieName } from '@/components/bunny/parts';
import type { Goal, Level, Pain, Role } from '@/content/types';
import { dayKey } from '@/lib/dates';

export type AnswerMode = 'text' | 'voice';

export type Answer = {
  id: string;
  questionId: string;
  text: string;
  mode: AnswerMode;
  durationSec: number;
  score: number;
  createdAt: number;
  audioUri?: string;
  sessionId?: string;
};

export type Profile = {
  name: string;
  goal: Goal | null;
  role: Role | null;
  level: Level | null;
  pains: Pain[];
  relatable: string[];
  focus: string[];
  interviewDate: string | null; // ISO date (yyyy-mm-dd)
  readiness: number | null; // from the onboarding demo
};

export type Settings = {
  haptics: boolean;
  voice: boolean;
  language: 'system' | 'en' | 'fr';
  reminders: boolean;
  reminderHour: number;
  tie: TieName;
};

type State = {
  hydrated: boolean;
  onboarded: boolean;
  isPro: boolean;
  profile: Profile;
  settings: Settings;
  answers: Answer[];
  favorites: string[];
  mastered: string[];
  readTips: string[];
  activeDays: string[];
};

type Actions = {
  setHydrated: () => void;
  updateProfile: (p: Partial<Profile>) => void;
  updateSettings: (s: Partial<Settings>) => void;
  completeOnboarding: () => void;
  restartOnboarding: () => void;
  setPro: (v: boolean) => void;
  addAnswer: (a: Omit<Answer, 'id' | 'createdAt'>) => Answer;
  deleteAnswer: (id: string) => void;
  toggleFavorite: (questionId: string) => boolean;
  toggleMastered: (questionId: string) => boolean;
  markTipRead: (tipId: string) => void;
  resetProgress: () => void;
};

const initialProfile: Profile = {
  name: '',
  goal: null,
  role: null,
  level: null,
  pains: [],
  relatable: [],
  focus: [],
  interviewDate: null,
  readiness: null,
};

const initialSettings: Settings = {
  haptics: true,
  voice: true,
  language: 'system',
  reminders: false,
  reminderHour: 9,
  tie: 'indigo',
};

const toggle = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

export const useApp = create<State & Actions>()(
  persist(
    (set, get) => ({
      hydrated: false,
      onboarded: false,
      isPro: false,
      profile: initialProfile,
      settings: initialSettings,
      answers: [],
      favorites: [],
      mastered: [],
      readTips: [],
      activeDays: [],

      setHydrated: () => set({ hydrated: true }),
      updateProfile: (p) => set((s) => ({ profile: { ...s.profile, ...p } })),
      updateSettings: (p) => set((s) => ({ settings: { ...s.settings, ...p } })),
      completeOnboarding: () => set({ onboarded: true }),
      restartOnboarding: () => set({ onboarded: false }),
      setPro: (v) => set({ isPro: v }),
      addAnswer: (a) => {
        const answer: Answer = { ...a, id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`, createdAt: Date.now() };
        const today = dayKey(new Date());
        set((s) => ({
          answers: [answer, ...s.answers],
          activeDays: s.activeDays.includes(today) ? s.activeDays : [...s.activeDays, today],
        }));
        return answer;
      },
      deleteAnswer: (id) => set((s) => ({ answers: s.answers.filter((a) => a.id !== id) })),
      toggleFavorite: (id) => {
        set((s) => ({ favorites: toggle(s.favorites, id) }));
        return get().favorites.includes(id);
      },
      toggleMastered: (id) => {
        set((s) => ({ mastered: toggle(s.mastered, id) }));
        return get().mastered.includes(id);
      },
      markTipRead: (id) => set((s) => (s.readTips.includes(id) ? s : { readTips: [...s.readTips, id] })),
      resetProgress: () => set({ answers: [], favorites: [], mastered: [], readTips: [], activeDays: [] }),
    }),
    {
      name: 'interview-bunny',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ hydrated: _h, ...rest }) => rest as unknown as State & Actions,
      onRehydrateStorage: () => (state) => state?.setHydrated(),
    },
  ),
);

export const getApp = () => useApp.getState();
