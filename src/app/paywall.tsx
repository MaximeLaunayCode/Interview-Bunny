import { router } from 'expo-router';

import { PaywallView } from '@/features/paywall/PaywallView';

export default function Paywall() {
  return <PaywallView onDone={() => router.back()} />;
}
