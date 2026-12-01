

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import type { Lifestyle, Mode, Preferences } from '@/types';

type Session = {
  token: string | null;
  name: string;
  email: string;
  mode: Mode | null;
  onboarded: boolean; // true once all four setup screens are finished
  preferences: Preferences | null;
  lifestyle: Lifestyle;
  photos: string[];
  bio: string;
};

const EMPTY: Session = {
  token: null,
  name: '',
  email: '',
  mode: null,
  onboarded: false,
  preferences: null,
  lifestyle: {},
  photos: [],
  bio: '',
};

type SessionValue = Session & {
  // EXPLAIN: Partial<Session> means "any of the fields, not all". So
  // update({ mode: 'seeker' }) changes only the mode and keeps everything else.
  update: (changes: Partial<Session>) => void;
  reset: () => void; // log out: forget everything
};

const SessionContext = createContext<SessionValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session>(EMPTY);

  const update = useCallback((changes: Partial<Session>) => {
    // EXPLAIN: setSession((old) => ...) uses the latest value. Safer than reading
    // `session` directly when two updates happen close together.
    setSession((old) => ({ ...old, ...changes }));
  }, []);

  const reset = useCallback(() => setSession(EMPTY), []);

  // useMemo: only make a new object when something changed, so screens don't re-draw for nothing.
  const value = useMemo(() => ({ ...session, update, reset }), [session, update, reset]);

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionValue {
  const value = useContext(SessionContext);
  // If you see this error, a screen is being drawn outside the SessionProvider.
  if (!value) throw new Error('useSession must be used inside <SessionProvider>');
  return value;
}
