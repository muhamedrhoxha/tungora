// Contact files. The app and the server hold the same copy of this file; the server's test checks it.
// vCard 3.0 is the version that both iPhone and Android read completely.
import { Card, cardName, cleanCard, emptyCard } from './card';

const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/,/g, '\\,').replace(/;/g, '\\;').replace(/\r?\n/g, '\\n');
const bytes = (ch: string) => { const n = ch.codePointAt(0)!; return n < 0x80 ? 1 : n < 0x800 ? 2 : n < 0x10000 ? 3 : 4; };

/** At most 75 bytes in a line, never cutting a letter such as ç in two. */
function fold(line: string): string {
  const out: string[] = [];
  let cur = '', size = 0;
  for (const ch of line) {
    if (size + bytes(ch) > (out.length ? 74 : 75)) { out.push(cur); cur = ''; size = 0; }
    cur += ch; size += bytes(ch);
  }
  return [...out, cur].join('\r\n ');
}

/** photo: JPEG as base64. page: the address of the published card. small: only what fits well in a QR code. */
export function toVcard(c: Card, o: { photo?: string; page?: string; small?: boolean } = {}): string {
  const v = ['BEGIN:VCARD', 'VERSION:3.0', `N:${esc(c.lastName)};${esc(c.firstName)};;;`, `FN:${esc(cardName(c))}`];
  if (c.company) v.push(`ORG:${esc(c.company)}`);
  if (!c.firstName && !c.lastName) v.push('X-ABShowAs:COMPANY');
  if (c.title) v.push(`TITLE:${esc(c.title)}`);
  if (c.phone) v.push(`TEL;TYPE=WORK,CELL:${c.phone}`);
  if (c.phone2 && !o.small) v.push(`TEL;TYPE=WORK:${c.phone2}`);
  if (c.email) v.push(`EMAIL;TYPE=WORK:${c.email}`);
  if (c.website) v.push(`URL:${c.website}`);
  if (!o.small) {
    if (c.street || c.city || c.country) v.push(`ADR;TYPE=WORK:;;${esc(c.street)};${esc(c.city)};;;${esc(c.country)}`);
    const links = [...(c.whatsapp ? [{ label: 'WhatsApp', url: `https://wa.me/${c.whatsapp.replace(/\D/g, '')}` }] : []), ...c.links, ...(o.page ? [{ label: 'Card', url: o.page }] : [])];
    links.forEach((l, i) => v.push(`item${i + 1}.URL:${l.url}`, `item${i + 1}.X-ABLabel:${esc(l.label)}`));
    if (c.line) v.push(`NOTE:${esc(c.line)}`);
    if (o.photo) v.push(`PHOTO;ENCODING=b;TYPE=JPEG:${o.photo}`);
  }
  return [...v, 'END:VCARD'].map(fold).join('\r\n') + '\r\n';
}

/** Reads the contact of a scanned QR code: a vCard or the shorter MECARD. null when it is neither. */
export function fromContactCode(text: string): Card | null {
  const vcard = /^\s*BEGIN:VCARD/i.test(text), mecard = /^\s*MECARD:/i.test(text);
  if (!vcard && !mecard) return null;
  const c: any = emptyCard();
  const lines = vcard ? text.replace(/\r?\n[ \t]/g, '').split(/\r?\n/) : text.replace(/^\s*MECARD:/i, '').split(/(?<!\\);/);
  const plain = (s: string) => s.replace(/\\n/gi, ' ').replace(/\\([\\,;:])/g, '$1').trim();
  const parts = (s: string) => s.split(/(?<!\\);/).map(plain);
  let name = '';
  const web: string[] = [];
  for (const line of lines) {
    const at = line.indexOf(':');
    if (at < 0) continue;
    const key = line.slice(0, at).replace(/^item\d+\./i, '').split(';')[0]!.toUpperCase(), value = line.slice(at + 1);
    if (key === 'N' && vcard) [c.lastName, c.firstName] = parts(value) as [string, string];
    else if (key === 'N') { const [last = '', first = ''] = value.split(',').map(plain); if (first) [c.lastName, c.firstName] = [last, first]; else name = last; }
    else if (key === 'FN') name = plain(value);
    else if (key === 'ORG') c.company ||= parts(value)[0];
    else if (key === 'TITLE' || key === 'ROLE') c.title ||= plain(value);
    else if (key === 'TEL') { const n = plain(value).replace(/^tel:/i, ''); if (!c.phone) c.phone = n; else c.phone2 ||= n; }
    else if (key === 'EMAIL') c.email ||= plain(value);
    else if (key === 'URL') web.push(plain(value));
    else if (key === 'NOTE') c.line ||= plain(value);
    else if (key === 'ADR' && vcard) { const a = parts(value); c.street ||= a[2] ?? ''; c.city ||= [a[5], a[3]].filter(Boolean).join(' '); c.country ||= a[6] ?? ''; }
    else if (key === 'ADR') c.street ||= plain(value);
  }
  if (!c.firstName && !c.lastName && name && name !== c.company) { const w = name.split(' '); c.lastName = w.length > 1 ? w.pop() : ''; c.firstName = w.join(' '); }
  c.website = web.shift() ?? '';
  c.links = web.map((url) => ({ label: '', url }));
  return cleanCard(c);
}
