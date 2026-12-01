export type Mode = 'seeker' | 'haver';

export type Preferences = {
  area: string;
  budgetMin: number; // naira per month
  budgetMax: number;
  moveIn: string;
  genderPref: string;
  ageRange: string; // preferred age range of a flatmate, e.g. '25-30'
};

export type Lifestyle = Record<string, string>;

export type Match = {
  id: string;
  name: string;
  age: number;
  score: number; // the "97% Match" badge
  area: string;
  budgetMin: number;
  budgetMax: number;
  verified: boolean;
  bio?: string; // the '?' means "might be missing". Handle it.
  photoUrl?: string;
  reasons: string[]; // "Why you match" bullets
  lifestyle: Lifestyle; // their answers, same keys as the lifestyle questions
};

export type InterestStatus = 'waiting' | 'mutual';
export type Interest = { match: Match; status: InterestStatus };

export type Profile = {
  id: string;
  [key: string]: unknown; // only id is known. Remove this line once the fields are known.
};

export type LoginResult = {
  token: string;
  name: string;
  email: string;
  onboarded: boolean; // true if the user already finished all the setup screens
};
