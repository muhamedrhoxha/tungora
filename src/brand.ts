// The name is in name.json, and as APP_NAME in the server's settings.
import named from './name.json';
export const NAME = named.name;
export const COMPANY_SITE = 'https://smartextract.co/';
export const SOURCE = 'https://github.com/muhamedrhoxha/tungora';
/** Printed QR codes and NFC tags hold this address: never change it after the first release. */
export const SERVER = (process.env.EXPO_PUBLIC_SERVER ?? 'https://tungora.pages.dev').replace(/\/$/, '');
