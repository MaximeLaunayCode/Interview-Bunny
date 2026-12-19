import { router } from 'expo-router';

import type { SheetAction } from '@/components/ActionSheet';
import type { Question } from '@/content/types';
import { useT } from '@/i18n';
import { haptic } from '@/lib/haptics';
import { shareText } from '@/lib/share';
import { useApp } from '@/store/app';

/** The context-menu actions every question offers (long press on iOS, action sheet elsewhere). */
export function useQuestionActions(question: Question): SheetAction[] {
  const { t, L } = useT();
  const fav = useApp((s) => s.favorites.includes(question.id));
  const mastered = useApp((s) => s.mastered.includes(question.id));
  const toggleFavorite = useApp((s) => s.toggleFavorite);
  const toggleMastered = useApp((s) => s.toggleMastered);
  return [
    {
      title: t.practice.practiceNow,
      ios: 'play.circle',
      md: 'play_circle',
      onPress: () => router.push({ pathname: '/session/[id]', params: { id: question.id } }),
    },
    {
      title: fav ? t.practice.unfavorite : t.practice.favorite,
      ios: fav ? 'heart.slash' : 'heart',
      md: fav ? 'heart_broken' : 'favorite',
      onPress: () => (toggleFavorite(question.id) ? haptic.success() : haptic.light()),
    },
    {
      title: mastered ? t.practice.unmaster : t.practice.master,
      ios: mastered ? 'arrow.uturn.backward.circle' : 'checkmark.seal',
      md: mastered ? 'undo' : 'verified',
      onPress: () => (toggleMastered(question.id) ? haptic.success() : haptic.light()),
    },
    {
      title: t.practice.shareQ,
      ios: 'square.and.arrow.up',
      md: 'share',
      onPress: () => shareText(`“${L(question.text)}”\n\n🐰👔 Interview Bunny`),
    },
  ];
}
