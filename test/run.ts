// The rules without a phone: npm test
import assert from 'node:assert/strict';
import { cleanCard, emptyCard } from '../src/card';
import { finish, offlineContact } from '../src/form';
import { fileName, printHtml } from '../src/print';
import { qr } from '../src/qr';
import { cardStore, Files, newKey, readKey, showKey } from '../src/store';
import { AppError, errorText, texts } from '../src/strings';

const random = (n: number) => crypto.getRandomValues(new Uint8Array(n));
const memory = (m = new Map<string, string>()): Files & { m: Map<string, string> } => ({ m, get: async (k) => m.get(k) ?? null, set: async (k, v) => { m.set(k, v); }, remove: async (k) => { m.delete(k); } });

(async () => {
  // recovery codes
  const key = newKey(random);
  assert.match(key, /^[a-z2-7]{32}$/); assert.notEqual(newKey(random), key);
  assert.equal(readKey(` ${showKey(key)}\n`), key); assert.equal(readKey(key.slice(1)), ''); assert.equal(readKey('0'.repeat(32)), '');

  // the cards on the phone; the key is only in the secure part
  const files = memory(), safe = memory(), s = cardStore(files, safe, random);
  const a = await s.add(cleanCard({ firstName: 'Ana' }), 'AAAA'), b = await s.add(cleanCard({ company: 'B' }), '');
  const k = await s.key(a.uid); assert.equal(await s.key(a.uid), k);
  assert.ok(![...files.m.values()].join().includes(k));
  await s.save({ ...a, id: 'abcdefghij', waiting: true });
  assert.deepEqual((await s.all()).map((c) => [c.card.firstName, c.id, c.waiting]), [['Ana', 'abcdefghij', true], ['', '', false]]);
  assert.equal(await s.restore(k, { id: 'abcdefghij', card: a.card, photo: '' }), null);
  await s.remove(a.uid); assert.equal(safe.m.size, 0); assert.deepEqual((await s.all()).map((c) => c.uid), [b.uid]);
  const r = await s.restore(k, { id: 'abcdefghij', card: a.card, photo: '' }); assert.equal(await s.key(r!.uid), k);

  // the form says what is wrong instead of dropping it
  assert.equal(finish(emptyCard()).ok, false);
  const f = finish({ ...emptyCard(), company: 'X', phone: '12', email: 'a@b', website: 'x', links: [{ label: '', url: 'nope' }, { label: '', url: '' }, { label: '', url: 'x.com/a' }] });
  assert.deepEqual([f.bad, f.badLinks, f.ok], [['phone', 'email', 'website'], [0], false]);
  assert.equal(finish({ ...emptyCard(), company: 'X', phone: '044 111 222', phone2: '044111222' }).ok, true);

  // codes: a usual contact goes in whole, an endless one still fits a code that phones can scan
  assert.match(offlineContact(cleanCard({ firstName: 'Ana', company: 'Y', website: 'x.co', phone: '+38344111222' })), /FN:Ana\r\n[^]*x\.co/);
  const long = (n: number) => 'Ë'.repeat(n);
  assert.ok(qr(offlineContact(cleanCard({ firstName: long(60), lastName: long(60), title: long(100), company: long(100), phone: '+123456789012345', email: 'a'.repeat(100) + '@abc.example', website: 'a.example/' + 'x'.repeat(280) }))).size <= 97);

  // the printed card: nothing that changes, nothing that breaks the page, always two pages
  const paper = printHtml(cleanCard({ firstName: 'Ana', lastName: '<b>&', title: 'Chef', company: 'Y', website: 'https://www.x.co/', phone: '+38344111222', phone2: '+38344111333', whatsapp: '+38344111444', email: 'ana@y.example', street: 'Main 1', city: 'Prishtina', country: 'Kosovo', links: [{ label: 'L', url: 'l.example/a' }] }), 'AAAA', 'https://a.example/abc', { scan: 'Scan' });
  for (const no of ['44111', 'ana@', 'Main', 'Prishtina', 'Kosovo', 'l.example', '<b>', 'undefined', 'NaN']) assert.ok(!paper.includes(no), no);
  for (const yes of ['Ana', '&#60;b&#62;&#38;', 'Chef', '>x.co<', 'base64,AAAA']) assert.ok(paper.includes(yes), yes);
  assert.equal(paper.split('<svg').length, 3);
  assert.equal(fileName(cleanCard({ firstName: 'Ana/..', lastName: 'Çela' })), 'Ana-Çela.pdf'); assert.equal(fileName(cleanCard({ company: '…' })), 'card.pdf');

  // both languages say everything
  assert.deepEqual(Object.keys(texts.sq), Object.keys(texts.en));
  for (const [n, v] of Object.entries(texts.sq)) assert.ok(v && (v !== (texts.en as any)[n] || ['email'].includes(n)), n);
  assert.equal(errorText(new AppError('limit'), 'en').includes('limit'), true); assert.equal(errorText(new TypeError(), 'sq'), errorText(new AppError('unknown'), 'sq'));
  console.log('all rules hold');
})();
