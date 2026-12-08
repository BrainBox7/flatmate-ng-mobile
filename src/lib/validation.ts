export function emailProblem(email: string): string | null {
  const value = email.trim();
  if (!value) return 'Enter your email.';
  // EXPLAIN: a very simple check: something@something.something. Real validation
  // happens on the server. This only catches typos early.
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'That email does not look right.';
  return null;
}

export function passwordProblem(password: string): string | null {
  if (!password) return 'Enter a password.';
  if (password.length < 8) return 'Use at least 8 characters.';
  return null;
}

export function nameProblem(name: string): string | null {
  if (name.trim().length < 2) return 'Enter your full name.';
  return null;
}

// "250000" -> 250000. Letters, commas and spaces are stripped. Empty gives NaN.
export function toNumber(text: string): number {
  const digits = text.replace(/[^0-9]/g, '');
  return digits === '' ? NaN : Number(digits);
}

// 250000 -> "₦250,000"
export function naira(amount: number): string {
  return '₦' + amount.toLocaleString('en-NG');
}

