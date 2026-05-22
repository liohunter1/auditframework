import bcrypt from 'bcryptjs';

const BCRYPT_ROUNDS = 12;
export const MIN_PASSWORD_LENGTH = 10;

/**
 * Synchronously hash a password with bcrypt (12 rounds).  Used by seed scripts
 * and by the credentials provider's helpers where async overhead is not needed.
 */
export function hashPasswordSync(password: string): string {
  return bcrypt.hashSync(password, BCRYPT_ROUNDS);
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_ROUNDS);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

/**
 * Enforce a minimum password quality.  Returns a list of error strings (empty
 * if the password is acceptable).
 *
 * Policy: ≥ 10 chars, ≥ 1 lowercase, ≥ 1 uppercase, ≥ 1 digit.
 */
export function validatePasswordPolicy(password: string): string[] {
  const errors: string[] = [];
  if (!password || password.length < MIN_PASSWORD_LENGTH) errors.push(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
  if (!/[a-z]/.test(password)) errors.push('Password must include a lowercase letter.');
  if (!/[A-Z]/.test(password)) errors.push('Password must include an uppercase letter.');
  if (!/[0-9]/.test(password)) errors.push('Password must include a digit.');
  return errors;
}

/**
 * Generate a strong human-readable password (4 groups of 5 chars separated by
 * dashes, ambiguity-free alphabet).  Used by the bootstrap-admin seed.
 */
export function generateStrongPassword(): string {
  const alphabet = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const groups: string[] = [];
  for (let g = 0; g < 4; g++) {
    let s = '';
    for (let i = 0; i < 5; i++) s += alphabet[Math.floor(Math.random() * alphabet.length)];
    groups.push(s);
  }
  return groups.join('-');
}
