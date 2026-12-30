// The few requests to the server. Without Publish and without AI the app sends nothing.
import { Card, cleanCard } from './card';
import { SERVER } from './brand';
import { AppError, ErrorCode } from './strings';

const CODES: ErrorCode[] = ['busy', 'limit', 'badinput', 'noaccess', 'notallowed', 'nothing', 'denied', 'gone', 'notfound'];

async function call(method: string, path: string, key: string, body?: unknown): Promise<any> {
  let r: Response;
  const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 60_000);
  try {
    r = await fetch(`${SERVER}/api/${path}`, { method, signal: stop.signal, headers: { ...(key && { authorization: `Bearer ${key}` }), ...(body !== undefined && { 'content-type': 'application/json' }) }, body: body === undefined ? undefined : JSON.stringify(body) });
  } catch { throw new AppError('network'); } finally { clearTimeout(timer); }
  const answer = await r.json().catch(() => null);
  if (r.ok && answer) return answer;
  throw new AppError(CODES.includes(answer?.error) ? answer.error : r.status >= 500 ? 'busy' : 'unknown');
}

/** Only after the person allowed it: the server refuses it otherwise. */
export const read = async (kind: 'photo' | 'link' | 'text', data: string): Promise<Card> => cleanCard((await call('POST', 'read', '', { kind, data, consent: true })).card);
/** Publishes or updates. Safe to repeat: the same key always gives the same address. */
export const publish = async (key: string, card: Card, photo: string): Promise<string> => (await call('PUT', 'cards', key, { card, photo, terms: true })).id;
export const unpublish = async (key: string): Promise<void> => { try { await call('DELETE', 'cards', key); } catch (e) { if (!(e instanceof AppError && e.code === 'notfound')) throw e; } };
export const fetchCard = async (key: string): Promise<{ id: string; card: Card; photo: string }> => { const a = await call('GET', 'cards', key); return { id: a.id, card: cleanCard(a.card), photo: a.photo ?? '' }; };
export const pageOf = (id: string) => `${SERVER}/${id}`;
