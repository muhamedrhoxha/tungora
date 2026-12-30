import { useEffect, useState } from 'react';
import { BackHandler, Image, TextInputProps, View } from 'react-native';
import { Card, cardName, fullName, MOST_LINKS, TextField, LIMITS } from './card';
import { Draft, finish } from './form';
import { portrait } from './pictures';
import { useT } from './strings';
import { Button, Field, Notice, Screen, Sheet, T } from './ui';

const KEYS: Partial<Record<TextField, TextInputProps>> = {
  firstName: { autoComplete: 'given-name', textContentType: 'givenName', autoCapitalize: 'words' }, lastName: { autoComplete: 'family-name', textContentType: 'familyName', autoCapitalize: 'words' },
  title: { autoComplete: 'organization-title', textContentType: 'jobTitle' }, company: { autoComplete: 'organization', textContentType: 'organizationName', autoCapitalize: 'words' },
  phone: { keyboardType: 'phone-pad', autoComplete: 'tel', textContentType: 'telephoneNumber' }, phone2: { keyboardType: 'phone-pad' }, whatsapp: { keyboardType: 'phone-pad' },
  email: { keyboardType: 'email-address', autoComplete: 'email', textContentType: 'emailAddress', autoCapitalize: 'none', autoCorrect: false }, website: { keyboardType: 'url', autoCapitalize: 'none', autoCorrect: false },
  street: { autoCapitalize: 'words' }, city: { autoCapitalize: 'words' }, country: { autoCapitalize: 'words' },
};

export function Edit({ start, startPhoto, check, online, onBack, onSave }: { start: Card; startPhoto: string; check: boolean; online: boolean; onBack: () => void; onSave: (card: Card, photo: string) => Promise<void> }) {
  const { t, error } = useT();
  const [d, setD] = useState<Draft>(start), [photo, setPhoto] = useState(startPhoto);
  const [tried, setTried] = useState(false), [wrong, setWrong] = useState(''), [busy, setBusy] = useState(false), [leave, setLeave] = useState(false);
  const { card, bad, badLinks, ok } = finish(d);
  const companyOnly = !fullName(card) && !!card.company;
  const changed = check || photo !== startPhoto || JSON.stringify(d) !== JSON.stringify(start);
  const back = () => (changed ? setLeave(true) : onBack());
  useEffect(() => { const h = BackHandler.addEventListener('hardwareBackPress', () => { back(); return true; }); return () => h.remove(); });

  const field = (f: TextField, help?: string) => <Field key={f} label={t[f]} help={help} bad={tried && bad.includes(f)} value={d[f]} placeholder={companyOnly && (f === 'firstName' || f === 'lastName') ? t.optional : undefined} maxLength={LIMITS[f]} onChangeText={(v) => setD({ ...d, [f]: v })} {...KEYS[f]} />;
  const link = (n: number, url: string) => setD({ ...d, links: d.links.map((l, i) => (i === n ? { label: '', url } : l)) });
  const save = async () => {
    setTried(true); setWrong('');
    if (!ok) return;
    setBusy(true);
    try { await onSave(card, photo); } catch (e) { setWrong(error(e)); setBusy(false); }
  };
  const problem = !tried || ok ? '' : bad.length || badLinks.length ? `${t.badFields} ${[...bad.map((f) => t[f]), ...badLinks.map((n) => `${t.linkLabel1} ${n + 1}`)].join(', ')}` : t.needName;

  return (
    <Screen title={cardName(card) || t.editTitle} onBack={back}>
      {check && <Notice text={t.check} />}
      <View style={{ flexDirection: 'row', gap: 16, alignItems: 'center' }}>
        {!!photo && <Image accessibilityLabel={t.picture} source={{ uri: `data:image/jpeg;base64,${photo}` }} style={{ width: 88, height: 88, borderRadius: 14 }} />}
        <View style={{ flex: 1, gap: 4 }}>
          <Button kind="soft" label={photo ? t.changePicture : t.addPicture} onPress={async () => { setWrong(''); try { const p = await portrait(); if (p) setPhoto(p); } catch (e) { setWrong(error(e)); } }} />
          {!!photo && <Button kind="plain" label={t.removePicture} onPress={() => setPhoto('')} />}
        </View>
      </View>
      <T kind="h2">{t.person}</T>{companyOnly && <Notice text={t.companyCard(card.company)} />}{field('firstName')}{field('lastName')}{field('title')}{field('company')}{field('line')}
      <T kind="h2">{t.contact}</T>{field('phone', t.phoneHelp)}{field('phone2')}{field('whatsapp')}{field('email')}{field('website')}
      <T kind="h2">{t.links}</T>
      {d.links.map((l, n) => (
        <View key={n} style={{ gap: 2 }}>
          <Field label={l.label || `${t.linkLabel1} ${n + 1}`} bad={tried && badLinks.includes(n)} value={l.url} onChangeText={(v) => link(n, v)} keyboardType="url" autoCapitalize="none" autoCorrect={false} maxLength={300} placeholder="linkedin.com/in/…" />
          <Button kind="plain" label={`${t.removeLink} ${n + 1}`} onPress={() => setD({ ...d, links: d.links.filter((_, i) => i !== n) })} />
        </View>
      ))}
      {d.links.length < MOST_LINKS && <Button kind="soft" label={t.addLink} onPress={() => setD({ ...d, links: [...d.links, { label: '', url: '' }] })} />}
      <T kind="h2">{t.address}</T>{field('street')}{field('city')}{field('country')}
      <Notice text={problem || wrong} bad />
      <Button label={online ? t.saveOnline : t.save} busy={busy} onPress={save} />
      {leave && <Sheet title={t.leaveTitle} onClose={() => setLeave(false)}><Button label={t.leaveNo} onPress={() => setLeave(false)} /><Button kind="danger" label={t.leaveYes} onPress={onBack} /></Sheet>}
    </Screen>
  );
}
