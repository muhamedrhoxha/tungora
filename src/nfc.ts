import { Platform } from 'react-native';
import NfcManager, { Ndef, NfcTech } from 'react-native-nfc-manager';

export type NfcResult = 'done' | 'none' | 'off' | 'fail' | 'cancelled';
let stopped = false;

/** Writes the address to the next tag that touches the phone. An iPhone shows its own window with `hint`. */
export async function writeTag(url: string, hint: string): Promise<NfcResult> {
  stopped = false;
  try {
    if (!(await NfcManager.isSupported())) return 'none';
    await NfcManager.start();
    if (Platform.OS === 'android' && !(await NfcManager.isEnabled())) return 'off';
  } catch { return 'none'; }
  try {
    const bytes = Ndef.encodeMessage([Ndef.uriRecord(url)]);
    // Android sees brand-new empty tags as "formatable", which need another way of writing.
    const tech = await NfcManager.requestTechnology(Platform.OS === 'android' ? [NfcTech.Ndef, NfcTech.NdefFormatable] : NfcTech.Ndef, { alertMessage: hint });
    if (tech === NfcTech.NdefFormatable) await NfcManager.ndefFormatableHandlerAndroid.formatNdef(bytes);
    else await NfcManager.ndefHandler.writeNdefMessage(bytes);
    return 'done';
  } catch (e) {
    return stopped || /cancel/i.test(`${(e as any)?.constructor?.name} ${e}`) ? 'cancelled' : 'fail';
  } finally { NfcManager.cancelTechnologyRequest().catch(() => {}); }
}
export const stopTag = () => { stopped = true; NfcManager.cancelTechnologyRequest().catch(() => {}); };
