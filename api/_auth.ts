// Shared by the API functions. Each PIN opens its own site and gets its own token.
// (Files starting with "_" are not exposed as endpoints.)
import { createHmac, timingSafeEqual } from 'node:crypto';

export type Site = 'birthday' | 'christmas';

const SITES: { site: Site; env: string; label: string }[] = [
  { site: 'birthday', env: 'BIRTHDAY_PIN', label: 'saisai:unlocked' },
  { site: 'christmas', env: 'CHRISTMAS_PIN', label: 'saisai:christmas' },
];

function configured() {
  return SITES.map((s) => ({ ...s, pin: process.env[s.env] ?? '' })).filter((s) => /^\d{4}$/.test(s.pin));
}

function same(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

function makeToken(pin: string, label: string): string {
  const secret = process.env.SESSION_SECRET || `pin:${pin}`;
  return createHmac('sha256', secret).update(label).digest('hex');
}

export function hasPins(): boolean {
  return configured().length > 0;
}

/** Which site does this PIN open? null when the PIN is wrong. */
export function unlock(guess: string): { site: Site; token: string } | null {
  const match = configured().find((s) => same(guess, s.pin));
  return match ? { site: match.site, token: makeToken(match.pin, match.label) } : null;
}

/** Which site was this request unlocked for? null when it has no valid token. */
export function authorizedSite(request: Request): Site | null {
  const given = (request.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '');
  return configured().find((s) => same(given, makeToken(s.pin, s.label)))?.site ?? null;
}
