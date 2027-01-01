// Uses the web version like a person would, against a local server. See the README.
// node test/screens.cjs FOLDER_FOR_PICTURES [PICTURE_OF_A_CARD]
const { chromium, devices } = require('playwright'), assert = require('node:assert/strict'), path = require('node:path');
const OUT = process.argv[2], PAPER = process.argv[3], APP = process.env.APP ?? 'http://localhost:8799';
(async () => {
  const b = await chromium.launch();
  const open = async (o = {}) => { const c = await b.newContext({ ...devices['iPhone 14'], locale: 'en-GB', permissions: ['clipboard-read', 'clipboard-write'], ...o }); const p = await c.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', (e) => errors.push(String(e))); p.on('console', (m) => m.type() === 'error' && errors.push(m.text())); p.on('request', (r) => r.url().includes('/api/') && r.method() !== 'OPTIONS' && calls.push(r.method() + ' ' + new URL(r.url()).pathname)); await p.goto(APP); return p; };
  const errors = [], calls = [];
  try {
  const p = await open(), tap = (n, q = p) => q.getByRole('button', { name: n, exact: true }).click(), shot = async (n, q = p) => { await q.waitForTimeout(400); await q.screenshot({ path: path.join(OUT, n + '.png'), fullPage: true }); };
  const fits = async (q, n) => assert.ok(await q.evaluate(() => document.documentElement.scrollWidth <= innerWidth), n + ' is too wide');
  await p.getByText('Your business card, on every phone.').waitFor(); await shot('1-home');

  // by hand: nothing leaves the phone
  await tap('Make a card'); await shot('2-ways'); await tap('Type it myself');
  await tap('Save'); await p.getByText('Enter a name or a company.').waitFor();
  await p.getByLabel('First name').fill('Arta'); await p.getByLabel('Last name').fill('Çela'); await p.getByLabel('Company', { exact: true }).fill('Furra Dielli');
  await p.getByLabel('Email').fill('arta@furra'); await p.getByLabel('Phone', { exact: true }).fill('+383 44 000 111');
  await tap('Save'); await p.getByText('Please correct: Email').waitFor(); await shot('3-wrong');
  await p.getByLabel('Email').fill('arta@furra.example'); await tap('Add a link'); await p.getByPlaceholder('linkedin.com/in/…').fill('instagram.com/furra'); await tap('Save');
  await p.getByText('Only on this phone').waitFor(); await shot('4-offline'); assert.deepEqual(calls, [], 'something was sent before Publish');

  // publish
  await tap('Publish the card'); const go = p.getByRole('button', { name: 'Publish', exact: true });
  assert.ok(await go.isDisabled()); await p.getByRole('checkbox').nth(0).click(); assert.ok(await go.isDisabled()); await p.getByRole('checkbox').nth(1).click(); await shot('5-publish'); await go.click();
  await p.getByText('Your card is online').waitFor(); await shot('5b-code'); await tap('Close');
  await p.getByText('Online', { exact: true }).waitFor(); await shot('6-online');
  const label = await p.getByLabel(/^QR: http/).getAttribute('aria-label'), url = label.slice(4);
  const web = await open(); await web.goto(url); await web.getByRole('heading', { name: 'Arta Çela' }).waitFor(); await fits(web, 'page'); await shot('7-page', web);

  // no connection: saved here, sent later
  await tap('Edit'); await p.getByLabel('First name').fill('Artë'); await p.route('**/api/**', (r) => r.abort()); await tap('Save and update online');
  await p.getByText('Changes are not online yet').waitFor(); await p.unroute('**/api/**'); await tap('Update the online card'); await p.getByText('Online', { exact: true }).waitFor();
  await web.reload(); await web.getByRole('heading', { name: 'Artë Çela' }).waitFor();
  await tap('Edit'); await p.getByLabel('Last name').fill('X'); await tap('Back'); await p.getByText('Leave without saving?').waitFor(); await tap('Leave');
  await tap('Write an NFC tag'); await p.getByText('This phone cannot write NFC tags.').waitFor(); await tap('Close');

  // the PDF for printing holds no phone number or email
  await tap('PDF for printing'); await shot('7b-pdf'); await tap('Make the PDF'); await p.locator('#print').waitFor({ state: 'attached' });
  const paper = await p.locator('#print').getAttribute('srcdoc'); assert.match(paper, /Hold your phone/); assert.ok(!/44000111|arta@/.test(paper));
  await p.getByRole('checkbox').click(); await tap('Make the PDF'); await p.waitForFunction(() => !/Hold your phone/.test(document.getElementById('print')?.srcdoc ?? 'Hold your phone')); await tap('Close');

  // from text and from a picture, after asking
  if (PAPER) {
    await tap('Back'); await tap('Make a card'); await tap('Paste text'); await p.getByRole('textbox').fill('Liri Krasniqi\nArkitekte\nStudio Guri\n+383 49 222 333\nliri@studioguri.example');
    const before = calls.length; await tap('Fill in my card'); await p.getByText('May Google’s AI read this?').waitFor(); await shot('8-ask'); await tap('Not now'); assert.equal(calls.length, before, 'sent without permission');
    await tap('Fill in my card'); await tap('Allow, I am 18 or older'); await p.getByText('Please check every field.', { exact: false }).waitFor({ timeout: 30000 }); assert.equal(await p.getByLabel('Last name').inputValue(), 'Krasniqi'); await shot('9-read'); await tap('Save');
    await tap('Back'); await tap('Make a card'); const [f] = await Promise.all([p.waitForEvent('filechooser'), tap('Choose a picture of a card')]); await f.setFiles(PAPER);
    await p.getByText('Please check every field.', { exact: false }).waitFor({ timeout: 30000 }); assert.equal(await p.getByLabel('First name').inputValue(), 'Søren');
    const [g] = await Promise.all([p.waitForEvent('filechooser'), tap('Add a photo')]); await g.setFiles(PAPER); await p.getByLabel('Photo', { exact: true }).waitFor(); await tap('Save'); await p.getByText('Only on this phone').waitFor();
  }

  // a website without a person: a company card, saved without a name
  if (PAPER) {
    await tap('Back'); await tap('Make a card'); await tap('Read my website'); await p.getByRole('textbox').fill('smartextract.co/contact'); await tap('Fill in my card');
    await p.getByText('This is a company card, called “Smart Extract L.L.C.”', { exact: false }).waitFor({ timeout: 40000 }); assert.equal(await p.getByLabel('First name').inputValue(), ''); await shot('9b-company'); await tap('Save');
    await p.getByRole('heading', { name: 'Smart Extract L.L.C.' }).waitFor(); await p.getByText('Only on this phone').waitFor();
  }

  // the recovery code on a second phone, in Albanian and dark
  await tap('Back'); await shot('10-list'); await tap('Settings'); const code = await p.getByText(/^([A-Z2-7]{4}-){7}[A-Z2-7]{4}$/).innerText(); await shot('11-settings');
  const q = await open({ locale: 'sq-AL', colorScheme: 'dark', viewport: { width: 320, height: 640 } });
  await q.getByText('Kartela juaj e biznesit').waitFor(); await tap('Cilësimet', q); await q.getByLabel('Kodi i rikuperimit').fill('A'.repeat(32)); await tap('Riktheje', q); await q.getByText('Nuk u gjet asnjë kartelë').waitFor();
  await q.getByLabel('Kodi i rikuperimit').fill(code); await tap('Riktheje', q); await q.getByRole('heading', { name: 'Artë Çela' }).waitFor(); await fits(q, 'small'); await shot('12-second', q);
  await tap('Fshi kartelën', q); await tap('Po, fshije', q); await q.getByText('Kartela juaj e biznesit').waitFor();
  assert.equal((await web.goto(url)).status(), 404, 'the deleted card is still online');
  const real = errors.filter((e) => !/Failed to load resource/.test(e)); assert.deepEqual(real, []);
  console.log('all screens work'); await b.close();
  } catch (e) { for (const [n, c] of b.contexts().entries()) for (const q of c.pages()) await q.screenshot({ path: path.join(OUT, `stopped-${n}.png`) }).catch(() => {}); console.error(errors.join('\n')); throw e;
  }
})().catch((e) => { console.error(e); process.exit(1); });
