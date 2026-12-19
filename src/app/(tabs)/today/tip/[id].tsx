import { useLocalSearchParams } from 'expo-router';

import { TipArticle } from '@/features/playbook/TipArticle';

export default function PlaybookTip() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <TipArticle id={id} />;
}
