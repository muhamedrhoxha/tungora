// The card for a print shop: two pages of 85 × 55 mm with 3 mm bleed on each side.
// Paper cannot be changed later, so phone numbers, email and street stay off it: the code opens the card with the current ones.
// Everything is one drawing in millimetres, because iPhone and Android scale a web page differently when they make a PDF.
import { Card, cardName, fullName, hostOf, shortUrl } from './card';
import { qr } from './qr';

export const PAGE = { width: 258, height: 173 }; // 91 × 61 mm in points
const LEFT = 9, RIGHT = 82, TOP = 9, BOTTOM = 52;
const INK = '#0D1B21', GREY = '#46555E', ACCENT = '#5636B0';

const esc = (s: string) => s.replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);
/** Rather too wide than too narrow: the phone's own font is not known here. */
const widthOf = (s: string) => [...s].reduce((w, ch) => w + (/[ijltfrI.,:;'’|!()\s-]/.test(ch) ? 0.4 : /[mwMW@%]/.test(ch) ? 0.98 : /[\p{Lu}\p{N}]/u.test(ch) ? 0.74 : ch > '\u2e80' ? 1.05 : 0.6), 0);

function wrap(text: string, room: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    if (line && widthOf(`${line} ${word}`) <= room) { line += ` ${word}`; continue; }
    if (line) lines.push(line);
    line = '';
    for (const ch of word) { if (line && widthOf(line + ch) > room) { lines.push(line); line = ''; } line += ch; }
  }
  return [...lines, line];
}

type Block = { lines: string[]; size: number; color: string; weight: number; gap: number };
/** As large as it fits in so many lines. What does not fit in the smallest size ends with “…”. */
function block(text: string, width: number, o: { size: number; least: number; most: number; color: string; weight?: number; gap?: number }): Block[] {
  if (!text) return [];
  let size = o.size, lines = wrap(text, width / size);
  while (lines.length > o.most && size > o.least) { size = Math.max(o.least, size - 0.2); lines = wrap(text, width / size); }
  if (lines.length > o.most) {
    lines = lines.slice(0, o.most);
    let last = [...lines[o.most - 1]!];
    while (last.length && widthOf(last.join('') + '…') > width / size) last = last.slice(0, -1);
    lines[o.most - 1] = last.join('').trimEnd() + '…';
  }
  return [{ lines, size, color: o.color, weight: o.weight ?? 400, gap: o.gap ?? 0.8 }];
}
const heightOf = (blocks: Block[]) => blocks.reduce((h, b, n) => h + b.lines.length * b.size * 1.25 + (n ? b.gap : 0), 0);
function draw(blocks: Block[], x: number, top: number, anchor = 'start'): string {
  let y = top, out = '';
  blocks.forEach((b, n) => {
    if (n) y += b.gap;
    for (const l of b.lines) { out += `<text x="${x}" y="${(y + b.size * 0.95).toFixed(2)}" font-size="${b.size.toFixed(2)}" font-weight="${b.weight}" fill="${b.color}" text-anchor="${anchor}">${esc(l)}</text>`; y += b.size * 1.25; }
  });
  return out;
}

/** What is printed, and nothing else of the card. */
export const printed = (c: Card) => ({
  name: cardName(c), title: c.title, company: fullName(c) ? c.company : '', line: c.line,
  website: c.website && (shortUrl(c.website).length <= 40 ? shortUrl(c.website) : hostOf(c.website).replace(/^www\./, '')),
});

/** words: the texts next to the code and the NFC mark. Without `tag` there is no NFC mark. */
export function printHtml(card: Card, photo: string, url: string, words: { scan: string; tag?: string }): string {
  const p = printed(card), { size, isDark } = qr(url), side = 28, one = side / size;
  let code = '';
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (isDark(y, x)) { let n = 1; while (x + n < size && isDark(y, x + n)) n++; code += `M${x} ${y}h${n}v1h-${n}z`; x += n; }

  const pic = 26, wide = (photo || words.tag ? RIGHT - pic - 4 : RIGHT) - LEFT, middle = RIGHT - pic / 2;
  const who = [...block(p.name, wide, { size: 4.6, least: 3, most: 3, color: INK, weight: 700 }), ...block(p.title, wide, { size: 2.9, least: 2.3, most: 2, color: GREY })];
  const front = `<rect width="91" height="61" fill="#F5F3FF"/><path d="M67 6L91 -4V16z" fill="#DEEAFF"/><path d="M67 6L91 16V27L74 20z" fill="#F9E3EE"/><path d="M74 20L91 27V39L81 34.8z" fill="#E4DDF9"/>`
    + draw(block(p.company, wide, { size: 4, least: 2.8, most: 2, color: ACCENT, weight: 700 }), LEFT, TOP)
    + draw(who, LEFT, BOTTOM - heightOf(who))
    + (photo && `<clipPath id="round"><rect x="${RIGHT - pic}" y="${TOP}" width="${pic}" height="${pic}" rx="2.2"/></clipPath><image x="${RIGHT - pic}" y="${TOP}" width="${pic}" height="${pic}" preserveAspectRatio="xMidYMid slice" clip-path="url(#round)" href="data:image/jpeg;base64,${photo.replace(/[^A-Za-z0-9+/=]/g, '')}"/>`)
    + (words.tag ? `<g transform="translate(${middle - 1.4} 41.5)" fill="none" stroke="${ACCENT}" stroke-width=".55" stroke-linecap="round"><path d="M0 -.8q.45 .8 0 1.6M1.1 -1.5q.9 1.5 0 3M2.2 -2.2q1.35 2.2 0 4.4"/></g>` + draw(block(words.tag, pic, { size: 2.3, least: 2, most: 2, color: ACCENT }), middle, 46, 'middle') : '');

  const room = RIGHT - side - 4 - LEFT;
  const about = [
    ...block(p.name, room, { size: 4.4, least: 3, most: 3, color: INK, weight: 700 }), ...block(p.title, room, { size: 2.8, least: 2.3, most: 2, color: GREY }),
    ...block(p.company, room, { size: 2.8, least: 2.3, most: 2, color: GREY }), ...block(p.line, room, { size: 2.5, least: 2.2, most: 3, color: INK, gap: 2 }),
  ];
  const site = block(p.website, room, { size: 2.8, least: 2.2, most: 1, color: INK });
  const back = `<rect width="91" height="61" fill="#fff"/>` + draw(about, LEFT, TOP) + draw(site, LEFT, BOTTOM - heightOf(site))
    + `<path transform="translate(${RIGHT - side} ${TOP}) scale(${one})" d="${code}" fill="#0F0E16"/>`
    + draw(block(words.scan, side, { size: 2.7, least: 2.2, most: 2, color: ACCENT, weight: 600 }), RIGHT - side / 2, TOP + side + 2.5, 'middle');

  const page = (inside: string) => `<div><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 91 61">${inside}</svg></div>`;
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>@page{size:91mm 61mm;margin:0}html,body{margin:0;padding:0}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}div{break-inside:avoid;overflow:hidden}div+div{break-before:page}svg{display:block;width:100%;font-family:-apple-system,Roboto,"Segoe UI",Arial,sans-serif}</style></head><body>${page(front)}${page(back)}</body></html>`;
}
export const fileName = (c: Card) => `${[...cardName(c).replace(/[^\p{L}\p{M}\p{N}]+/gu, '-').replace(/^-|-$/g, '')].slice(0, 40).join('') || 'card'}.pdf`;
