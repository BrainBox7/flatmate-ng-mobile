
export const LAGOS_AREAS = [
  'Yaba',
  'Surulere',
  'Lekki',
  'Ajah',
  'Ikeja',
  'Victoria Island',
  'Ikorodu',
  'Maryland',
];

export const MOVE_IN_OPTIONS = ['Right away', 'Within a month', '1 to 3 months', 'Not sure yet'];

export const GENDER_PREFS = ['Any', 'Female only', 'Male only'];

export const AGE_RANGES = ['18-24', '25-30', '31-35', '36-40', '41+'];


export const LIFESTYLE_QUESTIONS = [
  {
    key: 'bills',
    label: 'How do you want to share bills?',
    options: ['Split equally', 'I pay more', 'Roommate pays more', 'Flexible'],
  },
  {
    key: 'cleanliness',
    label: 'How clean do you keep your space?',
    options: ['Very clean', 'Clean', 'Average', 'Relaxed'],
  },
  {
    key: 'cooking',
    label: 'How often do you cook?',
    options: ['Daily', 'Few times a week', 'Rarely', 'Never'],
  },
  {
    key: 'kitchen',
    label: 'Dishes and kitchen habits',
    options: ['Wash immediately', 'Wash later', 'Shared responsibility'],
  },
  {
    key: 'privacy',
    label: 'How private are you?',
    options: ['Very private', 'Balanced', 'Social / Open'],
  },
  {
    key: 'noise',
    label: 'Noise level you are comfortable with',
    options: ['Very quiet', 'Moderate', 'I don’t mind noise'],
  },
] as const;

// "25-30" -> true if age is 25 to 30. "41+" -> true if age is 41 or more.
export function ageInRange(age: number, range: string): boolean {
  if (range.endsWith('+')) return age >= Number(range.replace('+', ''));
  const [low, high] = range.split('-').map(Number);
  return age >= low && age <= high;
}
