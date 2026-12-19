import type { ReactNode } from 'react';

/** On native the app fills the screen. (See WebFrame.web.tsx for the browser preview frame.) */
export function WebFrame({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
