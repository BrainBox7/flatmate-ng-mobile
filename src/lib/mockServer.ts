
import { MOCK_OTP } from './config';
import { ageInRange } from './options';
import type { Interest, InterestStatus, Lifestyle, LoginResult, Match, Preferences } from '@/types';

const wait = (ms = 600) => new Promise<void>((resolve) => setTimeout(resolve, ms));

// ---- the "database" (plain variables) -------------------------------------------------

type User = {
  name: string;
  email: string;
  password: string;
  verified: boolean;
  onboarded: boolean;
  preferences?: Preferences;
  lifestyle?: Lifestyle;
};

// A demo account so you can test Login without signing up first.
const users = new Map<string, User>([
  [
    'demo@flatmate.ng',
    {
      name: 'Demo User',
      email: 'demo@flatmate.ng',
      password: 'password123',
      verified: true,
      onboarded: true,
    },
  ],
]);

const SAMPLE_MATCHES: Match[] = [
  {
    id: 'amaka-1',
    name: 'Amaka',
    age: 24,
    score: 0, // filled in by scoreMatch() below
    area: 'Yaba',
    budgetMin: 250000,
    budgetMax: 400000,
    verified: true,
    bio: 'Final-year student. I like a quiet flat and I cook on weekends.',
    reasons: [],
    lifestyle: { bills: 'Split equally', cleanliness: 'Very clean', cooking: 'Few times a week', kitchen: 'Wash immediately', privacy: 'Balanced', noise: 'Very quiet' },
  },
  {
    id: 'tunde-2',
    name: 'Tunde',
    age: 27,
    score: 0, // filled in by scoreMatch() below
    area: 'Lekki',
    budgetMin: 400000,
    budgetMax: 600000,
    verified: true,
    bio: 'Works in tech, mostly out of the house. Happy to split bills equally.',
    reasons: [],
    lifestyle: { bills: 'Split equally', cleanliness: 'Clean', cooking: 'Rarely', kitchen: 'Wash later', privacy: 'Very private', noise: 'Moderate' },
  },
  {
    id: 'chioma-3',
    name: 'Chioma',
    age: 23,
    score: 0, // filled in by scoreMatch() below
    area: 'Surulere',
    budgetMin: 200000,
    budgetMax: 350000,
    verified: false,
    bio: 'Nurse on shifts, so I need quiet in the daytime.',
    reasons: [],
    lifestyle: { bills: 'Flexible', cleanliness: 'Very clean', cooking: 'Daily', kitchen: 'Shared responsibility', privacy: 'Balanced', noise: 'Very quiet' },
  },
  {
    id: 'ife-4',
    name: 'Ife',
    age: 26,
    score: 0, // filled in by scoreMatch() below
    area: 'Ikeja',
    budgetMin: 300000,
    budgetMax: 450000,
    verified: false,
    reasons: [],
    lifestyle: { bills: 'Split equally', cleanliness: 'Average', cooking: 'Few times a week', kitchen: 'Wash later', privacy: 'Social / Open', noise: 'I don’t mind noise' },
  },
  {
    id: 'seyi-5',
    name: 'Seyi',
    age: 29,
    score: 0, // filled in by scoreMatch() below
    area: 'Ajah',
    budgetMin: 350000,
    budgetMax: 500000,
    verified: true,
    bio: 'Early riser. Gym, work, sleep. I keep the kitchen spotless.',
    reasons: [],
    lifestyle: { bills: 'Split equally', cleanliness: 'Very clean', cooking: 'Rarely', kitchen: 'Wash immediately', privacy: 'Very private', noise: 'Moderate' },
  },
  {
    id: 'ngozi-6',
    name: 'Ngozi',
    age: 25,
    score: 0, // filled in by scoreMatch() below
    area: 'Yaba',
    budgetMin: 220000,
    budgetMax: 320000,
    verified: true,
    bio: 'Designer. Love plants and a calm home.',
    reasons: [],
    lifestyle: { bills: 'Flexible', cleanliness: 'Clean', cooking: 'Few times a week', kitchen: 'Shared responsibility', privacy: 'Balanced', noise: 'Very quiet' },
  },
];

// Who the current user has shown interest in: matchId -> status.
const interests = new Map<string, InterestStatus>();

// ---- scoring --------------------------------------------------------------------------


function scoreMatch(match: Match, prefs?: Preferences, lifestyle?: Lifestyle) {
  let score = 50;
  const reasons: string[] = [];

  if (prefs) {
    if (match.area === prefs.area) {
      score += 15;
      reasons.push(`Both want ${prefs.area}`);
    }

    if (Math.max(match.budgetMin, prefs.budgetMin) <= Math.min(match.budgetMax, prefs.budgetMax)) {
      score += 15;
      reasons.push('Your budgets overlap');
    }
    if (prefs.ageRange && ageInRange(match.age, prefs.ageRange)) {
      score += 5;
      reasons.push(`In your preferred age range (${prefs.ageRange})`);
    }
  }
  if (lifestyle) {
    // Compare answer by answer, using the same keys on both sides.
    for (const [key, mine] of Object.entries(lifestyle)) {
      if (match.lifestyle[key] === mine) {
        score += 3;
        reasons.push(`Both: ${mine}`);
      }
    }
  }
  if (match.verified) reasons.push('Verified profile');

  return { ...match, score: Math.min(score, 99), reasons };
}

// The "logged-in user" for this fake server. A real server reads this from the token.
let currentEmail = 'demo@flatmate.ng';

// ---- the endpoints (one function each) ------------------------------------------------

export async function mockSignUp(input: { name: string; email: string; password: string }) {
  await wait();
  const email = input.email.trim().toLowerCase();
  if (users.get(email)?.verified) throw new Error('An account with this email already exists.');
  users.set(email, {
    name: input.name.trim(),
    email,
    password: input.password,
    verified: false,
    onboarded: false,
  });
  // A real server would send the code now. We just accept MOCK_OTP later.
}

export async function mockVerifyCode(email: string, code: string): Promise<string> {
  await wait();
  const user = users.get(email.trim().toLowerCase());
  if (!user) throw new Error('We could not find that account.');
  if (code !== MOCK_OTP) throw new Error('That code is wrong. Try again.');
  user.verified = true;
  currentEmail = user.email;
  return 'mock-token-' + user.email;
}

export async function mockResendCode(_email: string) {
  await wait(400);
}

export async function mockLogin(email: string, password: string): Promise<LoginResult> {
  await wait();
  const user = users.get(email.trim().toLowerCase());
  if (!user || user.password !== password) throw new Error('Wrong email or password.');
  if (!user.verified) throw new Error('Please verify your email first.');
  currentEmail = user.email;
  return {
    token: 'mock-token-' + user.email,
    name: user.name,
    email: user.email,
    onboarded: user.onboarded,
  };
}

export async function mockSavePreferences(prefs: Preferences) {
  await wait(400);
  const user = users.get(currentEmail);
  if (user) user.preferences = prefs;
}

export async function mockSaveLifestyle(answers: Lifestyle) {
  await wait(400);
  const user = users.get(currentEmail);
  if (user) user.lifestyle = answers;
}

export async function mockSaveProfile(_input: { photos: string[]; bio: string }) {
  await wait(700);
  const user = users.get(currentEmail);
  if (user) user.onboarded = true;
}

export async function mockGetMatches(): Promise<Match[]> {
  await wait();
  const user = users.get(currentEmail);
  return SAMPLE_MATCHES.map((m) => scoreMatch(m, user?.preferences, user?.lifestyle)).sort(
    (a, b) => b.score - a.score,
  );
}

export async function mockGetMatch(id: string): Promise<Match> {
  const all = await mockGetMatches();
  const found = all.find((m) => m.id === id);
  if (!found) throw new Error('Match not found.');
  return found;
}

// "Mutual" = the other person is interested too. Faked: people scoring 80+ always are.
export async function mockShowInterest(id: string): Promise<InterestStatus> {
  const match = await mockGetMatch(id);
  const status: InterestStatus = match.score >= 80 ? 'mutual' : 'waiting';
  interests.set(id, status);
  return status;
}

export async function mockGetInterests(): Promise<Interest[]> {
  await wait(400);
  const all = await mockGetMatches();
  return all
    .filter((m) => interests.has(m.id))
    .map((m) => ({ match: m, status: interests.get(m.id) as InterestStatus }));
}

export async function mockGetInterestStatus(id: string): Promise<InterestStatus | null> {
  return interests.get(id) ?? null;
}
