// One card: its codes, publishing, NFC, sharing and deleting.
import { useState } from 'react';
import { Image, Linking, Platform, Share, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { pageOf, publish, unpublish } from './api';
import { SERVER } from './brand';
import { cardName, fullName } from './card';
import { offlineContact } from './form';
import { NfcResult, stopTag, writeTag } from './nfc';
import { forgetPdfs, sharePdf } from './pdf';
import { store } from './phone';
import { fileName, printHtml } from './print';
import { MyCard, showKey } from './store';
import { useT } from './strings';
import { Button, Check, Code, Notice, Screen, Sheet, T, Tabs } from './ui';

/** Puts what is on the phone online. The card is saved before, so nothing is lost without a connection. */
export async function sync(c: MyCard): Promise<MyCard> {
  const id = await publish(await store.key(c.uid), c.card, c.photo);
  return store.save({ ...c, id, waiting: false });
}

export function Show({ mine, onBack, onEdit, onChange, onGone }: { mine: MyCard; onBack: () => void; onEdit: () => void; onChange: (c: MyCard) => void; onGone: () => void }) {
  const { t, lang, error } = useT(), { card, id } = mine, url = pageOf(id);
  const [tab, setTab] = useState<'on' | 'off'>(id ? 'on' : 'off');
  const [open, setOpen] = useState<'publish' | 'code' | 'delete' | 'nfc' | 'pdf' | null>(null), [tagged, setTagged] = useState(true), [own, setOwn] = useState(false), [terms, setTerms] = useState(false);
  const [busy, setBusy] = useState(false), [wrong, setWrong] = useState(''), [tag, setTag] = useState<NfcResult | null>(null), [copied, setCopied] = useState(false), [code, setCode] = useState('');

  const run = async (job: () => Promise<void>) => { setBusy(true); setWrong(''); try { await job(); } catch (e) { setWrong(error(e)); } finally { setBusy(false); } };
  const goOnline = () => run(async () => { const first = !id; onChange(await sync(mine)); setTab('on'); setCode(first ? showKey(await store.key(mine.uid)) : ''); setOpen(first ? 'code' : null); });
  const nfc = async () => {
    setTag(null); if (Platform.OS !== 'ios') setOpen('nfc');
    const r = await writeTag(url, `${t.nfcHold}. ${where}`);
    if (r === 'cancelled') setOpen(null); else { setTag(r); setOpen('nfc'); }
  };
  const share = async () => {
    try { await Share.share(Platform.OS === 'ios' ? { url } : { message: url }); }
    catch { await Clipboard.setStringAsync(url); setCopied(true); setTimeout(() => setCopied(false), 2500); }
  };
  const tagText: Record<Exclude<NfcResult, 'cancelled'>, string> = { done: t.nfcDone, none: t.nfcNone, off: t.nfcOff, fail: t.nfcFail };
  const where = Platform.OS === 'ios' ? t.nfcHoldIphone : t.nfcHoldAndroid;
  const close = () => { if (open === 'nfc' && !tag) stopTag(); setWrong(''); setOpen(null); };

  return (
    <Screen title={cardName(card)} onBack={onBack}>
      <View style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}>
        {!!mine.photo && <Image accessible={false} source={{ uri: `data:image/jpeg;base64,${mine.photo}` }} style={{ width: 64, height: 64, borderRadius: 12 }} />}
        <View style={{ flex: 1 }}>{!!card.title && <T>{card.title}</T>}{!!fullName(card) && !!card.company && <T muted>{card.company}</T>}<T kind="small" muted>{mine.waiting ? t.waiting : id ? t.online : t.onPhone}</T></View>
      </View>
      {mine.waiting && <Button label={t.retry} busy={busy} onPress={goOnline} />}
      {!!id && <Tabs value={tab} options={[['on', t.codeOnline], ['off', t.codeOffline]]} onChange={setTab} />}
      {tab === 'on' && id
        ? <><Code text={url} label={`QR: ${url}`} /><T kind="small" muted style={{ textAlign: 'center' }}>{t.codeOnlineHelp}</T></>
        : <><Code text={offlineContact(card)} label={`QR: ${cardName(card)}`} /><T kind="small" muted style={{ textAlign: 'center' }}>{t.codeOfflineHelp}</T></>}
      {!open && <Notice text={wrong} bad />}
      {id ? <><Button label={copied ? t.copied : t.share} onPress={share} /><Button kind="soft" label={t.nfc} onPress={nfc} /><Button kind="soft" label={t.pdf} onPress={() => { setWrong(''); setOpen('pdf'); }} /><Button kind="soft" label={t.open} onPress={() => Linking.openURL(url)} /></>
        : <><T>{t.publishHelp}</T><Button label={t.publish} onPress={() => { setOwn(false); setTerms(false); setOpen('publish'); }} /></>}
      <Button kind="soft" label={t.edit} onPress={onEdit} /><Button kind="danger" label={t.del} onPress={() => setOpen('delete')} />

      {open === 'publish' && <Sheet title={t.publishTitle} onClose={close}>
        <T>{t.publishText}</T>
        <Check label={t.publishOwn} on={own} onPress={() => setOwn(!own)} /><Check label={t.publishTerms} on={terms} onPress={() => setTerms(!terms)} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}><Button kind="plain" label={t.terms} onPress={() => Linking.openURL(`${SERVER}/terms?lang=${lang}`)} /><Button kind="plain" label={t.privacy} onPress={() => Linking.openURL(`${SERVER}/privacy?lang=${lang}`)} /></View>
        <Notice text={wrong} bad />
        <Button label={t.publishDo} busy={busy} disabled={!own || !terms} onPress={goOnline} /><Button kind="plain" label={t.cancel} onPress={close} />
      </Sheet>}
      {open === 'code' && <Sheet title={t.isOnline} onClose={close}>
        <T>{t.keepCode}</T><T selectable style={{ fontFamily: 'monospace' }}>{code}</T>
        <Button label={copied ? t.copied : t.copy} onPress={async () => { await Clipboard.setStringAsync(code); setCopied(true); }} /><Button kind="plain" label={t.close} onPress={() => { setCopied(false); close(); }} />
      </Sheet>}
      {open === 'delete' && <Sheet title={t.delTitle} onClose={close}>
        <T>{t.delText}</T>{!!id && <T>{t.delOnline}</T>}<Notice text={wrong} bad />
        <Button kind="danger" label={t.delYes} busy={busy} onPress={() => run(async () => { if (id) await unpublish(await store.key(mine.uid)); await store.remove(mine.uid); forgetPdfs(); onGone(); })} /><Button label={t.cancel} onPress={close} />
      </Sheet>}
      {open === 'pdf' && <Sheet title={t.pdf} onClose={close}>
        <T>{t.pdfText}</T><T>{t.pdfWhat}</T>
        <Check label={t.pdfTag} on={tagged} onPress={() => setTagged(!tagged)} /><Notice text={wrong} bad />
        <Button label={t.pdfDo} busy={busy} onPress={() => run(() => sharePdf(printHtml(card, mine.photo, url, { scan: t.pdfScan, ...(tagged && { tag: t.pdfHold }) }), fileName(card), t.pdf))} /><Button kind="plain" label={t.close} onPress={close} />
      </Sheet>}
      {open === 'nfc' && <Sheet title={t.nfc} onClose={close}>
        {tag && tag !== 'cancelled' ? <Notice text={tagText[tag]} bad={tag !== 'done'} /> : <><T>{t.nfcHold}</T><T muted>{where}</T></>}
        <Button kind={tag ? 'main' : 'plain'} label={tag ? t.close : t.cancel} onPress={close} />
      </Sheet>}
    </Screen>
  );
}
