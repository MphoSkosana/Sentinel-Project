import { randomUUID } from 'crypto';

export const uniqueEmail = (prefix = 'api') => `${prefix}.${Date.now()}.${randomUUID().slice(0, 8)}@urg.test`;
export const passwordOfLength = (n: number) => 'Ab1!'.repeat(Math.ceil(n / 4)).slice(0, n);
export const DEFAULT_PASSWORD = 'Valid#123';

/** Decodes the payload of a JWT without verifying it (inspection only). */
export function jwtPayload(token: string): Record<string, unknown> {
  const part = token.split('.')[1];
  return JSON.parse(Buffer.from(part, 'base64url').toString('utf8'));
}
