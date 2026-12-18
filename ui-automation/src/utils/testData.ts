import { randomUUID } from 'crypto';

/** Unique, readable email per test so tests never collide when run in parallel. */
export function uniqueEmail(prefix = 'sentinel'): string {
  return `${prefix}.${Date.now()}.${randomUUID().slice(0, 8)}@urg.test`;
}

/** Password of an exact length built from mixed character classes. */
export function passwordOfLength(length: number): string {
  return 'Ab1!'.repeat(Math.ceil(length / 4)).slice(0, length);
}

export const DEFAULT_PASSWORD = 'Valid#123';
export const DEFAULT_SECURITY_ANSWER = 'Durban';
