// The cards on this phone. Their keys are kept apart, in the phone's secure storage.
import { Card, cleanCard } from './card';

export type MyCard = {
  uid: string; card: Card;
  photo: string;     // JPEG as base64, or ''
  id: string;        // address of the published card, or ''
  waiting: boolean;  // changed here, not yet online
};
export type Files = { get(k: string): Promise<string | null>; set(k: string, v: string): Promise<void>; remove(k: string): Promise<void> };
type Random = (n: number) => Uint8Array;

const ALPHABET = 'abcdefghijklmnopqrstuvwxyz234567';
/** 32 letters, 160 random bits. */
export const newKey = (random: Random) => Array.from(random(32), (b) => ALPHABET[b % 32]).join('');
export const showKey = (key: string) => key.toUpperCase().match(/.{4}/g)!.join('-');
export const readKey = (typed: string) => { const k = typed.toLowerCase().replace(/[^a-z0-9]/g, ''); return /^[a-z2-7]{32}$/.test(k) ? k : ''; };

export function cardStore(files: Files, safe: Files, random: Random) {
  const list = async (): Promise<string[]> => JSON.parse((await files.get('cards')) ?? '[]');
  const all = async (): Promise<MyCard[]> => {
    const found = await Promise.all((await list()).map(async (uid) => { const s = await files.get(`card-${uid}`); return s ? { ...JSON.parse(s), uid } as MyCard : null; }));
    return found.filter((c) => c !== null).map((c) => ({ uid: c.uid, card: cleanCard(c.card), photo: c.photo ?? '', id: c.id ?? '', waiting: !!c.waiting }));
  };
  const save = async (c: MyCard) => {
    await files.set(`card-${c.uid}`, JSON.stringify(c)); // first the card, then the list: a stop in between loses nothing that was shown
    const uids = await list();
    if (!uids.includes(c.uid)) await files.set('cards', JSON.stringify([...uids, c.uid]));
    return c;
  };
  return {
    all, save,
    add: (card: Card, photo: string) => save({ uid: newKey(random).slice(0, 12), card, photo, id: '', waiting: false }),
    /** The key is stored before the card goes online, so a published card always has its key here. */
    async key(uid: string): Promise<string> {
      const has = await safe.get(`key-${uid}`);
      if (has) return has;
      const key = newKey(random);
      await safe.set(`key-${uid}`, key);
      return key;
    },
    async restore(key: string, got: { id: string; card: Card; photo: string }): Promise<MyCard | null> {
      if ((await all()).some((c) => c.id === got.id)) return null;
      const uid = newKey(random).slice(0, 12);
      await safe.set(`key-${uid}`, key);
      return save({ uid, ...got, waiting: false });
    },
    async remove(uid: string) {
      await files.set('cards', JSON.stringify((await list()).filter((u) => u !== uid)));
      await files.remove(`card-${uid}`); await safe.remove(`key-${uid}`);
    },
    setting: (k: string) => files.get(`set-${k}`), setSetting: (k: string, v: string) => files.set(`set-${k}`, v),
  };
}
export type Store = ReturnType<typeof cardStore>;
