// Makes the PDF on the phone and hands it to the phone's share menu. Nothing goes to our server.
import { Directory, File, Paths } from 'expo-file-system';
import { printToFileAsync } from 'expo-print';
import { shareAsync } from 'expo-sharing';
import { PAGE } from './print';

const folder = () => new Directory(Paths.cache, 'print');
/** A PDF stays until the next one, because the app that got it may still be reading it. */
export function forgetPdfs() { try { const f = folder(); if (f.exists) f.delete(); } catch { /* only a temporary file: it must not stop the deletion of a card */ } }

export async function sharePdf(html: string, name: string, title: string): Promise<void> {
  forgetPdfs(); folder().create({ intermediates: true, idempotent: true });
  const made = new File((await printToFileAsync({ html, ...PAGE, margins: { top: 0, right: 0, bottom: 0, left: 0 }, textZoom: 100 })).uri);
  await made.move(new File(folder(), name), { overwrite: true });
  await shareAsync(made.uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: title });
}
