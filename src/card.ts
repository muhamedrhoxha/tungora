// A card and its rules. The app and the server hold the same copy of this file; the server's test checks it.

export type Link = { label: string; url: string };
export type Card = {
  firstName: string; lastName: string; title: string; company: string; line: string;
  phone: string; phone2: string; whatsapp: string; email: string; website: string;
  street: string; city: string; country: string;
  links: Link[];
};

export const LIMITS = {
  firstName: 60, lastName: 60, title: 100, company: 100, line: 160,
  phone: 30, phone2: 30, whatsapp: 30, email: 120, website: 300,
  street: 120, city: 80, country: 60,
} as const;
export type TextField = keyof typeof LIMITS;
export const TEXT_FIELDS = Object.keys(LIMITS) as TextField[];
export const MOST_LINKS = 8;

export const emptyCard = (): Card => ({ ...(Object.fromEntries(TEXT_FIELDS.map((f) => [f, ''])) as Record<TextField, string>), links: [] });

/** One line, without control characters or the marks that turn the writing direction around. */
export const tidy = (v: unknown, max: number) =>
  typeof v === 'string' ? v.normalize('NFC').replace(/[\u0000-\u001f\u007f-\u009f\u200b\u200e\u200f\u202a-\u202e\u2066-\u2069\ufeff]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max).trim() : '';

export function tidyPhone(v: unknown): string {
  const s = tidy(v, 40).replace(/\(0\)/g, '').replace(/[^\d+]/g, '');
  const n = (s.startsWith('00') ? '+' + s.slice(2) : s).replace(/(?!^)\+/g, '');
  return /^\+?\d{4,15}$/.test(n) ? n : '';
}

export function tidyEmail(v: unknown): string {
  const s = tidy(v, LIMITS.email).replace(/^mailto:/i, '');
  return /^[^\s@<>"'(),;:\\]+@[^\s@<>"'(),;:\\/]+\.[^\s@<>"'(),;:\\/.]{2,}$/.test(s) ? s : '';
}

/** A public web address, or ''. Never javascript:, a file, a name inside a network, a bare IP address or a hidden login. */
export function tidyUrl(v: unknown): string {
  let s = tidy(v, LIMITS.website);
  if (!s) return '';
  if (!/^[a-z][a-z0-9+.-]*:/i.test(s) || /^[^/:]+\.[a-z]{2,}:\d/i.test(s)) s = 'https://' + s;
  const m = /^https?:\/\/([^/?#\s]+)([/?#]\S*)?$/i.exec(s);
  if (!m) return '';
  const host = m[1]!.toLowerCase();
  if (!/^([\p{L}\p{N}]([\p{L}\p{N}-]*[\p{L}\p{N}])?\.)+(\p{L}{2,}|xn--[a-z0-9-]+)$/u.test(host) || /\.(local|localhost|internal|lan|home|onion)$/.test(host)) return '';
  return s.replace(/^http(s?):\/\/[^/?#]+/i, (x) => x.toLowerCase());
}

export const fullName = (c: Card) => [c.firstName, c.lastName].filter(Boolean).join(' ');
/** What the card is called: the person, or the company where there is no person. */
export const cardName = (c: Card) => fullName(c) || c.company;

/** Whatever came in, as a card with only allowed values. */
export function cleanCard(v: any): Card {
  const c = emptyCard();
  if (!v || typeof v !== 'object') return c;
  for (const f of TEXT_FIELDS) c[f] = tidy(v[f], LIMITS[f]);
  c.phone = tidyPhone(v.phone); c.phone2 = tidyPhone(v.phone2); c.whatsapp = tidyPhone(v.whatsapp);
  if (c.phone2 === c.phone) c.phone2 = '';
  c.email = tidyEmail(v.email); c.website = tidyUrl(v.website);
  const seen = new Set<string>();
  for (const l of Array.isArray(v.links) ? v.links.slice(0, 30) : []) {
    const url = tidyUrl(l?.url);
    if (!url || seen.has(url) || c.links.length >= MOST_LINKS) continue;
    seen.add(url);
    c.links.push({ label: tidy(l.label, 40) || linkName(url), url });
  }
  return c;
}

const KNOWN: [RegExp, string][] = [
  [/(^|\.)linkedin\.com$/, 'LinkedIn'], [/(^|\.)instagram\.com$/, 'Instagram'], [/(^|\.)(facebook\.com|fb\.com)$/, 'Facebook'],
  [/(^|\.)tiktok\.com$/, 'TikTok'], [/(^|\.)(youtube\.com|youtu\.be)$/, 'YouTube'], [/(^|\.)(x\.com|twitter\.com)$/, 'X'],
  [/(^|\.)github\.com$/, 'GitHub'], [/(^|\.)(t\.me|telegram\.me)$/, 'Telegram'], [/(^|\.)(behance\.net)$/, 'Behance'],
];
export const hostOf = (url: string) => (/^https?:\/\/([^/?#]+)/i.exec(url)?.[1] ?? '').toLowerCase();
export function linkName(url: string): string {
  const host = hostOf(url);
  return KNOWN.find(([r]) => r.test(host))?.[1] ?? host.replace(/^www\./, '');
}
export const shortUrl = (url: string) => url.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '');
