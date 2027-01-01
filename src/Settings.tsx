import { useEffect, useState } from 'react';
import { Linking, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { version } from '../package.json';
import { fetchCard } from './api';
import { COMPANY_SITE, NAME, SERVER, SOURCE } from './brand';
import { cardName } from './card';
import { store } from './phone';
import { MyCard, readKey, showKey } from './store';
import { AppError, Lang, useT } from './strings';
import { Button, Check, Field, Notice, Screen, T, Tabs } from './ui';

export function Settings({ cards, onBack, onLang, onRestored }: { cards: MyCard[]; onBack: () => void; onLang: (l: Lang) => void; onRestored: (c: MyCard) => void }) {
  const { t, lang, error } = useT();
  const [ai, setAi] = useState(false), [codes, setCodes] = useState<Record<string, string>>({}), [copied, setCopied] = useState('');
  const [typed, setTyped] = useState(''), [busy, setBusy] = useState(false), [wrong, setWrong] = useState('');
  const online = cards.filter((c) => c.id);
  useEffect(() => {
    store.setting('ai').then((v) => setAi(v === 'yes'));
    Promise.all(online.map(async (c) => [c.uid, showKey(await store.key(c.uid))] as const)).then((all) => setCodes(Object.fromEntries(all)));
  }, [cards]);
  const restore = async () => {
    setWrong(''); setBusy(true);
    try {
      const key = readKey(typed), mine = key && (await store.restore(key, await fetchCard(key)));
      if (mine) onRestored(mine); else setWrong(key ? t.restoreHave : t.restoreBad);
    } catch (e) { setWrong(e instanceof AppError && e.code === 'notfound' ? t.restoreBad : error(e)); } finally { setBusy(false); }
  };
  return (
    <Screen title={t.settings} onBack={onBack}>
      <T kind="h2">{t.language}</T><Tabs value={lang} options={[['en', 'English'], ['sq', 'Shqip']]} onChange={onLang} />
      <View><Check label={t.aiSetting} on={ai} onPress={() => { setAi(!ai); store.setSetting('ai', ai ? 'no' : 'yes'); }} /><T kind="small" muted>{t.aiSettingHelp}</T></View>
      <T kind="h2">{t.codes}</T><T muted>{online.length ? t.codesHelp : t.codesNone}</T>
      {online.map((c) => (
        <View key={c.uid} style={{ gap: 8 }}>
          <T style={{ fontWeight: '600' }}>{cardName(c.card)}</T><T selectable style={{ fontFamily: 'monospace' }}>{codes[c.uid] ?? ''}</T>
          <Button kind="soft" label={copied === c.uid ? t.copied : t.copy} onPress={async () => { await Clipboard.setStringAsync(codes[c.uid] ?? ''); setCopied(c.uid); }} />
        </View>
      ))}
      <T kind="h2">{t.restore}</T>
      <Field label={t.restoreLabel} value={typed} onChangeText={setTyped} autoCapitalize="characters" autoCorrect={false} autoComplete="off" maxLength={80} placeholder="XXXX-XXXX-…" />
      <Notice text={wrong} bad /><Button kind="soft" label={t.restoreDo} busy={busy} disabled={!typed.trim()} onPress={restore} />
      <T kind="h2">{t.about}</T><T>{NAME} {version}. {t.free}.</T><T muted>{t.source}</T>
      <Button kind="soft" label={t.business} onPress={() => Linking.openURL(COMPANY_SITE)} />
      <Button kind="plain" label={t.sourceOpen} onPress={() => Linking.openURL(SOURCE)} /><Button kind="plain" label={t.privacy} onPress={() => Linking.openURL(`${SERVER}/privacy?lang=${lang}`)} /><Button kind="plain" label={t.terms} onPress={() => Linking.openURL(`${SERVER}/terms?lang=${lang}`)} />
    </Screen>
  );
}
