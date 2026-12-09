import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { setAuthToken, setUnauthorizedHandler } from './api';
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

const STORE_KEY = 'flatmate-session';

// EXPLAIN: SecureStore only exists on phones. In a browser (npx expo start --web) we use
// localStorage instead, so you can test "stay logged in" on your computer too. localStorage
// is NOT encrypted, which is fine for testing and wrong for a real web release.
const storage = {
  get: async (): Promise<string | null> =>
    Platform.OS === 'web' ? window.localStorage.getItem(STORE_KEY) : SecureStore.getItemAsync(STORE_KEY),
  set: async (value: string) => {
    if (Platform.OS === 'web') window.localStorage.setItem(STORE_KEY, value);
    else await SecureStore.setItemAsync(STORE_KEY, value);
  },
  remove: async () => {
    if (Platform.OS === 'web') window.localStorage.removeItem(STORE_KEY);
    else await SecureStore.deleteItemAsync(STORE_KEY);
  },
};

// Only these fields are written to the phone.
function toStored(s: Session) {
  const { token, name, email, mode, onboarded, preferences, lifestyle, bio } = s;
  return { token, name, email, mode, onboarded, preferences, lifestyle, bio };
}

type SessionValue = Session & {
  ready: boolean; // false until the saved login has been read from the phone
  // EXPLAIN: Partial<Session> means "any of the fields, not all". So
  // update({ mode: 'seeker' }) changes only the mode and keeps everything else.
  update: (changes: Partial<Session>) => void;
  reset: () => void; // log out: forget everything
};

const SessionContext = createContext<SessionValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session>(EMPTY);
  const [ready, setReady] = useState(false);

  // 1. ON START: read the saved login, once.
  useEffect(() => {
    (async () => {
      try {
        const raw = await storage.get();
        if (raw) {
          const saved = JSON.parse(raw) as Partial<Session>;
          if (saved.token) {
            setSession({ ...EMPTY, ...saved });
            setAuthToken(saved.token); // api.ts must know the token before any screen asks for data
          }
        }
      } catch (e) {
        // EXPLAIN: storage can fail (web has no SecureStore, or the saved text is damaged).
        // Not being able to restore is NOT an error for the user: they just log in again.
        console.log('could not restore session:', e);
      } finally {
        setReady(true); // ALWAYS open the app, even if reading failed, or it would stay blank
      }
    })();
  }, []);

  // 2. ON EVERY CHANGE: save. No token = logged out = delete what was saved.
  useEffect(() => {
    if (!ready) return; // do not save the empty starting state over a real saved login
    (async () => {
      try {
        if (session.token) await storage.set(JSON.stringify(toStored(session)));
        else await storage.remove();
      } catch (e) {
        console.log('could not save session:', e);
      }
    })();
  }, [session, ready]);

  const update = useCallback((changes: Partial<Session>) => {
    // EXPLAIN: setSession((old) => ...) uses the latest value. Safer than reading
    // `session` directly when two updates happen close together.
    setSession((old) => ({ ...old, ...changes }));
    // Hand the token to api.ts so every later request sends it.
    if ('token' in changes) setAuthToken(changes.token ?? null);
  }, []);

  const reset = useCallback(() => {
    setSession(EMPTY);
    setAuthToken(null);
  }, []);

  // 3. TOKEN EXPIRED: when the server answers 401, api.ts calls this. Clearing the session
  // sends the user back to login (the guard in (tabs)/_layout.tsx notices there is no token).
  useEffect(() => {
    setUnauthorizedHandler(reset);
  }, [reset]);

  // useMemo: only make a new object when something changed, so screens don't re-draw for nothing.
  const value = useMemo(() => ({ ...session, ready, update, reset }), [session, ready, update, reset]);

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionValue {
  const value = useContext(SessionContext);
  // If you see this error, a screen is being drawn outside the SessionProvider.
  if (!value) throw new Error('useSession must be used inside <SessionProvider>');
  return value;
}
