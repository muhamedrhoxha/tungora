import { toVcard } from './vcard';
import { Card, cardName, cleanCard, LIMITS, TextField } from './card';

export type Draft = Omit<Card, 'links'> & { links: { label: string; url: string }[] };
/** The finished card, and the fields where the rules would have dropped what was typed. */
export function finish(d: Draft): { card: Card; bad: TextField[]; badLinks: number[]; ok: boolean } {
  const card = cleanCard(d);
  const bad = (Object.keys(LIMITS) as TextField[]).filter((f) => d[f].trim() && !card[f] && !(f === 'phone2' && cleanCard({ phone: d.phone2 }).phone));
  const badLinks = d.links.flatMap((l, n) => (l.url.trim() && !cleanCard({ links: [l] }).links.length ? [n] : []));
  return { card, bad, badLinks, ok: !!cardName(card) && !bad.length && !badLinks.length };
}

/** The contact inside the code that works without internet. Long details are left out, because a code with too much in it cannot be scanned. */
export function offlineContact(card: Card): string {
  const c = { ...card }, size = () => encodeURIComponent(toVcard(c, { small: true })).replace(/%../g, '.').length;
  for (const f of ['phone2', 'whatsapp', 'title', 'website', 'company', 'email'] as const) { if (size() <= 420) break; if (f !== 'company' || cardName({ ...c, company: '' })) c[f] = ''; }
  return toVcard(c, { small: true });
}
