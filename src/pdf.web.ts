// In a browser, which is only for trying the screens, its own print window makes the PDF.
export function forgetPdfs() {}
export async function sharePdf(html: string, _name: string, _title: string): Promise<void> {
  document.getElementById('print')?.remove();
  const f = Object.assign(document.createElement('iframe'), { id: 'print', srcdoc: html });
  f.style.display = 'none';
  await new Promise((done) => { f.onload = done; document.body.append(f); });
  f.contentWindow!.print();
}
