// The ways to fill in a card. Each ends on the edit screen, where the person checks the result.
import { useState } from 'react';
import { Platform, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { read } from './api';
import { Card, emptyCard } from './card';
import { pickContact } from './contacts';
import { store } from './phone';
import { paperCard } from './pictures';
import { AppError, useT } from './strings';
import { Button, Field, Notice, Row, Screen, Sheet, T } from './ui';
import { fromContactCode } from './vcard';

type Way = 'link' | 'text' | 'scan' | null;
export function Make({ onBack, onFilled }: { onBack: () => void; onFilled: (card: Card, check: boolean) => void }) {
  const { t, error } = useT();
  const [way, setWay] = useState<Way>(null), [typed, setTyped] = useState(''), [busy, setBusy] = useState(false), [wrong, setWrong] = useState('');
  const [ask, setAsk] = useState<(() => void) | null>(null);
  const [camera, askCamera] = useCameraPermissions();

  const run = async (job: () => Promise<void>) => { setWrong(''); try { await job(); } catch (e) { setWrong(error(e)); } finally { setBusy(false); } };
  /** Nothing is sent to the AI before the person has allowed it. */
  const allowed = async (then: () => void) => ((await store.setting('ai')) === 'yes' ? then() : setAsk(() => then));
  const photo = (fromCamera: boolean) => allowed(() => run(async () => {
    const data = await paperCard(fromCamera);
    if (!data) return;
    setBusy(true);
    onFilled(await read('photo', data), true);
  }));
  const typedIn = (kind: 'link' | 'text') => allowed(() => run(async () => { setBusy(true); onFilled(await read(kind, typed.trim()), true); }));
  const go = (w: Way) => { setWrong(''); setTyped(''); setWay(w); };

  const sheet = ask && (
    <Sheet title={t.aiTitle} onClose={() => setAsk(null)}>
      <T>{t.aiText}</T><T>{t.aiText2}</T>
      <Button label={t.aiYes} onPress={async () => { const then = ask; await store.setSetting('ai', 'yes'); setAsk(null); setTimeout(then, Platform.OS === 'ios' ? 500 : 0); /* an iPhone opens the camera only after the sheet has gone */ }} />
      <Button kind="plain" label={t.aiNo} onPress={() => setAsk(null)} />
    </Sheet>
  );

  if (way === 'link' || way === 'text') return (
    <Screen title={way === 'link' ? t.linkTitle : t.textTitle} onBack={() => go(null)}>
      {way === 'link'
        ? <Field label={t.linkLabel} help={t.linkHelp} value={typed} onChangeText={setTyped} autoFocus autoCapitalize="none" autoCorrect={false} keyboardType="url" inputMode="url" maxLength={300} placeholder="example.com/about" />
        : <Field label={t.textLabel} value={typed} onChangeText={setTyped} autoFocus multiline maxLength={8000} />}
      <Notice text={wrong} bad />
      <Button label={busy ? t.reading : t.read} busy={busy} disabled={typed.trim().length < 4} onPress={() => typedIn(way)} />
      {sheet}
    </Screen>
  );
  if (way === 'scan') return (
    <Screen title={t.scanTitle} onBack={() => go(null)}>
      {camera?.granted && <View style={{ aspectRatio: 1, borderRadius: 18, overflow: 'hidden', backgroundColor: '#000' }}>
        <CameraView style={{ flex: 1 }} barcodeScannerSettings={{ barcodeTypes: ['qr'] }} onBarcodeScanned={({ data }) => { const c = fromContactCode(data); if (c) onFilled(c, false); else setWrong(t.scanNot); }} />
      </View>}
      <Notice text={wrong} bad />
    </Screen>
  );
  return (
    <Screen title={t.makeTitle} onBack={onBack}>
      <T muted>{t.makeHelp}</T>
      {busy && <Notice text={t.reading} />}<Notice text={wrong} bad />
      <View pointerEvents={busy ? 'none' : 'auto'} style={{ opacity: busy ? 0.4 : 1 }}>
        <Row icon="camera" label={t.fromPhoto} onPress={() => photo(true)} />
        <Row icon="picture" label={t.fromPicture} onPress={() => photo(false)} />
        <Row icon="link" label={t.fromLink} onPress={() => go('link')} />
        <Row icon="text" label={t.fromText} onPress={() => go('text')} />
        <Row icon="code" label={t.fromCode} onPress={() => run(async () => { if (!camera?.granted && !(await askCamera()).granted) throw new AppError('permission'); go('scan'); })} />
        {Platform.OS !== 'web' && <Row icon="person" label={t.fromContact} onPress={() => run(async () => { const c = await pickContact(); if (c) onFilled(c, false); })} />}
        <Row icon="pen" label={t.byHand} onPress={() => onFilled(emptyCard(), false)} />
      </View>
      {sheet}
    </Screen>
  );
}
