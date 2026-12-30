import qrcode from 'qrcode-generator';

/** The library's own UTF-8 option is missing in some builds, so it gets the bytes ready-made. */
const utf8 = (s: string) => [...encodeURIComponent(s).matchAll(/%([0-9A-F]{2})|[^%]/g)].map((m) => (m[1] ? parseInt(m[1], 16) : m[0].charCodeAt(0)));
export function qr(text: string): { size: number; isDark(row: number, column: number): boolean } {
  qrcode.stringToBytes = utf8;
  const q = qrcode(0, 'M');
  q.addData(text, 'Byte'); q.make();
  return { size: q.getModuleCount(), isDark: (r, c) => q.isDark(r, c) };
}
