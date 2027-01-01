// Every text the user sees, in English and Albanian.
import { createContext, useContext } from 'react';
import { NAME } from './brand';

const en = {
  tagline: 'Your business card, on every phone.', intro: 'Free, with no account. People scan a code or touch a tag, and your contact is saved on their phone.',
  newCard: 'Make a card', myCards: 'My cards', settings: 'Settings', back: 'Back', cancel: 'Cancel', close: 'Close', free: 'A free app by Smart Extract',
  online: 'Online', onPhone: 'Only on this phone', waiting: 'Changes are not online yet',

  makeTitle: 'How do you want to fill it in?', makeHelp: 'You can check and change everything afterwards.',
  fromPhoto: 'Photograph a paper card', fromPicture: 'Choose a picture of a card', fromLink: 'Read my website', fromText: 'Paste text', fromCode: 'Scan a contact QR code', fromContact: 'Use a contact on this phone', byHand: 'Type it myself',
  linkTitle: 'Read my website', linkLabel: 'Address of your website or About page', linkHelp: 'Only public pages of your own website or company.', read: 'Fill in my card',
  textTitle: 'Paste text', textLabel: 'For example an email signature', reading: 'Reading the details…',
  scanTitle: 'Hold the QR code in the frame', scanNot: 'This code does not hold a contact.',

  aiTitle: 'May Google’s AI read this?', aiText: `To fill in the card, ${NAME} sends the photo, text or web page through our server to Google’s Gemini. It is used only to read the details. We do not store it, and Google does not use it to improve its products.`,
  aiText2: 'Send only professional contact details: your own, or those of people who agreed. You can change your mind in the settings.', aiYes: 'Allow, I am 18 or older', aiNo: 'Not now', aiSetting: 'Google’s AI may fill in cards', aiSettingHelp: 'Needed for photos, websites and pasted text. We ask again when it is off.',

  editTitle: 'Your card', check: 'Please check every field. A computer read these details and can be wrong.',
  firstName: 'First name', lastName: 'Last name', title: 'Job title', company: 'Company', line: 'What you do, in one line', phone: 'Phone', phone2: 'Second phone', whatsapp: 'WhatsApp number', email: 'Email', website: 'Website', street: 'Street and number', city: 'Postcode and city', country: 'Country',
  companyCard: (name: string) => `This is a company card, called “${name}”. You can save it like this. For a personal card, add your name.`, optional: 'Not needed for a company card',
  person: 'Person', contact: 'Contact', address: 'Address', links: 'Links', linkLabel1: 'Link', addLink: 'Add a link', removeLink: 'Remove link', picture: 'Photo', addPicture: 'Add a photo', changePicture: 'Change the photo', removePicture: 'Remove',
  phoneHelp: 'With the country code, for example +383.', save: 'Save', saveOnline: 'Save and update online', leaveTitle: 'Leave without saving?', leaveYes: 'Leave', leaveNo: 'Keep editing',
  needName: 'Enter a name or a company.', badFields: 'Please correct:',

  codeOnline: 'Card', codeOffline: 'Without internet', codeOnlineHelp: 'Opens your card. The code stays the same when you change your details.', codeOfflineHelp: 'Saves name, company, phone, email and website. It needs no internet, but a printed code never changes.',
  publish: 'Publish the card', publishHelp: 'Your card gets its own page on the internet. Then one code shows everything, with your photo and links, and works on NFC tags and printed cards.',
  publishTitle: 'Publish the card?', publishText: 'Everyone who has the address or the code can see what is on this card. You can change or delete it at any time.', publishOwn: 'These are my own details, or I have permission to publish them.', publishTerms: 'I accept the terms of use and have read the privacy policy.', publishDo: 'Publish', terms: 'Terms of use', privacy: 'Privacy policy',
  retry: 'Update the online card', share: 'Share', open: 'Open the page', nfc: 'Write an NFC tag', edit: 'Edit', del: 'Delete the card',
  pdf: 'PDF for printing', pdfText: 'A PDF for a print shop: two sides, 85 × 55 mm, with 3 mm bleed.', pdfWhat: 'It shows your photo, name, job title, company, what you do and website. Phone numbers, email and address are not printed, because they can change. The QR code opens your card with your current details.', pdfTag: 'Print the NFC sign “Hold your phone here”. Only for cards with an NFC tag.', pdfDo: 'Make the PDF', pdfScan: 'Scan to save my contact', pdfHold: 'Hold your phone here',
  nfcHold: 'Hold the tag to the phone', nfcHoldIphone: 'Hold it to the top edge of the iPhone.', nfcHoldAndroid: 'Usually it works best in the middle of the back.', nfcDone: 'The tag is ready. Test it with another phone.', nfcNone: 'This phone cannot write NFC tags.', nfcOff: 'Turn on NFC in the settings of your phone.', nfcFail: 'The tag was not written. Hold it still and try again. It may be locked or too small.',
  delTitle: 'Delete this card?', delText: 'It is deleted from this phone.', delOnline: 'Its page on the internet is deleted too. Printed codes and tags stop working for good.', delYes: 'Yes, delete it',

  language: 'Language', codes: 'Recovery codes', codesHelp: 'With this code you can change or delete a published card from another phone. Keep it like a password: whoever has it controls the card.', isOnline: 'Your card is online', keepCode: 'Keep this recovery code in a safe place, like a password. You need it to change or delete the card from a new phone. It is also in the settings.', codesNone: 'Published cards show their recovery code here.', copy: 'Copy', copied: 'Copied',
  restore: 'Get a card back', restoreLabel: 'Recovery code', restoreDo: 'Get it back', restoreBad: 'No card was found for this code.', restoreHave: 'This card is already on this phone.',
  about: 'About', source: 'The source code is open source under the Apache License 2.0.', sourceOpen: 'See the source code', business: 'Need software or a website?',
};
export type Texts = typeof en;
const sq: Texts = {
  tagline: 'Kartela juaj e biznesit, në çdo telefon.', intro: 'Falas dhe pa llogari. Njerëzit skanojnë kodin ose prekin etiketën, dhe kontakti juaj ruhet në telefonin e tyre.',
  newCard: 'Krijo një kartelë', myCards: 'Kartelat e mia', settings: 'Cilësimet', back: 'Kthehu', cancel: 'Anulo', close: 'Mbyll', free: 'Aplikacion falas nga Smart Extract',
  online: 'Në internet', onPhone: 'Vetëm në këtë telefon', waiting: 'Ndryshimet nuk janë ende në internet',

  makeTitle: 'Si dëshironi ta plotësoni?', makeHelp: 'Pastaj mund të kontrolloni dhe ndryshoni gjithçka.',
  fromPhoto: 'Fotografo një kartelë letre', fromPicture: 'Zgjidh fotografinë e një kartele', fromLink: 'Lexo faqen time web', fromText: 'Ngjit tekst', fromCode: 'Skano kodin QR të një kontakti', fromContact: 'Përdor një kontakt nga telefoni', byHand: 'E plotësoj vetë',
  linkTitle: 'Lexo faqen time web', linkLabel: 'Adresa e faqes suaj ose e faqes “Rreth nesh”', linkHelp: 'Vetëm faqe publike tuajat ose të kompanisë suaj.', read: 'Plotëso kartelën',
  textTitle: 'Ngjit tekst', textLabel: 'Për shembull nënshkrimi i emailit', reading: 'Po lexohen të dhënat…',
  scanTitle: 'Mbajeni kodin QR brenda kornizës', scanNot: 'Ky kod nuk përmban kontakt.',

  aiTitle: 'A mund ta lexojë AI e Google-it?', aiText: `Për ta plotësuar kartelën, ${NAME} e dërgon fotografinë, tekstin ose faqen web përmes serverit tonë te Gemini i Google-it. Përdoret vetëm për të lexuar të dhënat. Ne nuk e ruajmë, dhe Google nuk e përdor për t’i përmirësuar produktet e veta.`,
  aiText2: 'Dërgoni vetëm të dhëna profesionale të kontaktit: tuajat, ose të njerëzve që kanë dhënë pëlqimin. Mund ta ndryshoni mendimin te cilësimet.', aiYes: 'Lejo, jam 18 vjeç ose më i madh', aiNo: 'Jo tani', aiSetting: 'AI e Google-it mund t’i plotësojë kartelat', aiSettingHelp: 'Nevojitet për fotografi, faqe web dhe tekst të ngjitur. Kur është e fikur, pyesim përsëri.',

  editTitle: 'Kartela juaj', check: 'Ju lutemi kontrolloni çdo fushë. Këto të dhëna i lexoi një kompjuter dhe mund të ketë gabime.',
  firstName: 'Emri', lastName: 'Mbiemri', title: 'Pozita', company: 'Kompania', line: 'Me çfarë merreni, në një rresht', phone: 'Telefoni', phone2: 'Telefoni i dytë', whatsapp: 'Numri i WhatsApp-it', email: 'Email', website: 'Faqja web', street: 'Rruga dhe numri', city: 'Kodi postar dhe qyteti', country: 'Shteti',
  companyCard: (name) => `Kjo është kartelë e kompanisë, me emrin “${name}”. Mund ta ruani kështu. Për kartelë personale, shtoni emrin tuaj.`, optional: 'Nuk nevojitet për kartelë të kompanisë',
  person: 'Personi', contact: 'Kontakti', address: 'Adresa', links: 'Lidhjet', linkLabel1: 'Lidhja', addLink: 'Shto një lidhje', removeLink: 'Hiq lidhjen', picture: 'Fotografia', addPicture: 'Shto një fotografi', changePicture: 'Ndrysho fotografinë', removePicture: 'Hiqe',
  phoneHelp: 'Me kodin e shtetit, për shembull +383.', save: 'Ruaj', saveOnline: 'Ruaj dhe përditëso në internet', leaveTitle: 'Të dilni pa ruajtur?', leaveYes: 'Dil', leaveNo: 'Vazhdo',
  needName: 'Shkruani një emër ose një kompani.', badFields: 'Ju lutemi korrigjoni:',

  codeOnline: 'Kartela', codeOffline: 'Pa internet', codeOnlineHelp: 'Hap kartelën tuaj. Kodi mbetet i njëjtë kur i ndryshoni të dhënat.', codeOfflineHelp: 'Ruan emrin, kompaninë, telefonin, emailin dhe faqen web. Nuk ka nevojë për internet, por kodi i shtypur nuk ndryshon më.',
  publish: 'Publiko kartelën', publishHelp: 'Kartela merr faqen e vet në internet. Atëherë një kod i tregon të gjitha, me fotografi dhe lidhje, dhe punon edhe në etiketa NFC dhe në kartela të shtypura.',
  publishTitle: 'Ta publikojmë kartelën?', publishText: 'Kushdo që e ka adresën ose kodin mund ta shohë çfarë ka në këtë kartelë. Mund ta ndryshoni ose ta fshini në çdo kohë.', publishOwn: 'Këto janë të dhënat e mia, ose kam leje t’i publikoj.', publishTerms: 'I pranoj kushtet e përdorimit dhe e kam lexuar politikën e privatësisë.', publishDo: 'Publiko', terms: 'Kushtet e përdorimit', privacy: 'Politika e privatësisë',
  retry: 'Përditëso kartelën në internet', share: 'Shpërndaj', open: 'Hap faqen', nfc: 'Shkruaj një etiketë NFC', edit: 'Ndrysho', del: 'Fshi kartelën',
  pdf: 'PDF për shtyp', pdfText: 'Një PDF për shtypshkronjën: dy anë, 85 × 55 mm, me 3 mm hapësirë për prerje.', pdfWhat: 'Tregon fotografinë, emrin, pozitën, kompaninë, me çfarë merreni dhe faqen web. Numrat e telefonit, emaili dhe adresa nuk shtypen, sepse mund të ndryshojnë. Kodi QR e hap kartelën me të dhënat tuaja aktuale.', pdfTag: 'Shtyp shenjën NFC “Afroni telefonin këtu”. Vetëm për kartela me etiketë NFC.', pdfDo: 'Krijo PDF-në', pdfScan: 'Skanoni për ta ruajtur kontaktin tim', pdfHold: 'Afroni telefonin këtu',
  nfcHold: 'Afroni etiketën te telefoni', nfcHoldIphone: 'Mbajeni te skaji i sipërm i iPhone-it.', nfcHoldAndroid: 'Zakonisht punon më së miri në mes të pjesës së pasme.', nfcDone: 'Etiketa është gati. Provojeni me një telefon tjetër.', nfcNone: 'Ky telefon nuk mund të shkruajë etiketa NFC.', nfcOff: 'Ndizeni NFC te cilësimet e telefonit.', nfcFail: 'Etiketa nuk u shkrua. Mbajeni pa lëvizur dhe provoni përsëri. Mund të jetë e bllokuar ose tepër e vogël.',
  delTitle: 'Ta fshijmë këtë kartelë?', delText: 'Fshihet nga ky telefon.', delOnline: 'Fshihet edhe faqja e saj në internet. Kodet e shtypura dhe etiketat nuk punojnë më kurrë.', delYes: 'Po, fshije',

  language: 'Gjuha', codes: 'Kodet e rikuperimit', codesHelp: 'Me këtë kod mund ta ndryshoni ose ta fshini një kartelë të publikuar nga një telefon tjetër. Ruajeni si fjalëkalim: kush e ka, e kontrollon kartelën.', isOnline: 'Kartela juaj është në internet', keepCode: 'Ruajeni këtë kod rikuperimi në vend të sigurt, si një fjalëkalim. Ju duhet për ta ndryshuar ose fshirë kartelën nga një telefon i ri. E gjeni edhe te cilësimet.', codesNone: 'Kartelat e publikuara e tregojnë këtu kodin e rikuperimit.', copy: 'Kopjo', copied: 'U kopjua',
  restore: 'Rikthe një kartelë', restoreLabel: 'Kodi i rikuperimit', restoreDo: 'Riktheje', restoreBad: 'Nuk u gjet asnjë kartelë për këtë kod.', restoreHave: 'Kjo kartelë është tashmë në këtë telefon.',
  about: 'Rreth aplikacionit', source: 'Kodi burimor është i hapur, nën licencën Apache 2.0.', sourceOpen: 'Shihni kodin burimor', business: 'Ju duhet softuer ose faqe web?',
};
export type Lang = 'en' | 'sq';
export const texts: Record<Lang, Texts> = { en, sq };

export type ErrorCode = 'network' | 'busy' | 'limit' | 'badinput' | 'noaccess' | 'notallowed' | 'nothing' | 'denied' | 'gone' | 'notfound' | 'permission' | 'picture' | 'unknown';
export class AppError extends Error { constructor(public code: ErrorCode) { super(code); } }
const errors: Record<Lang, Record<ErrorCode, string>> = {
  en: {
    network: 'There is no internet connection.', busy: 'This does not work right now. Try again in a few minutes.', limit: 'You have reached today’s limit. Try again tomorrow, or type it yourself.',
    badinput: 'This could not be read. Check the address, or try something else.', noaccess: 'The website could not be opened. Check the address, or paste the text instead.', notallowed: 'This website does not allow automatic reading. Copy the text there and use “Paste text”.',
    nothing: 'No contact details were found in it.', denied: 'This card belongs to another phone.', gone: 'This card was taken down because it broke the terms of use. Write to contact@smartextract.co if this is a mistake.', notfound: 'It was not found.',
    permission: 'The app has no permission for this. You can change it in the settings of your phone.', picture: 'This picture could not be opened.', unknown: 'Something went wrong. Please try again.',
  },
  sq: {
    network: 'Nuk ka lidhje me internetin.', busy: 'Nuk punon për momentin. Provoni përsëri pas disa minutash.', limit: 'E keni arritur kufirin e sotëm. Provoni nesër, ose plotësojeni vetë.',
    badinput: 'Kjo nuk u lexua dot. Kontrolloni adresën ose provoni diçka tjetër.', noaccess: 'Faqja web nuk u hap. Kontrolloni adresën, ose ngjitni tekstin.', notallowed: 'Kjo faqe nuk lejon lexim automatik. Kopjojeni tekstin atje dhe përdorni “Ngjit tekst”.',
    nothing: 'Nuk u gjetën të dhëna kontakti.', denied: 'Kjo kartelë i takon një telefoni tjetër.', gone: 'Kjo kartelë u hoq sepse i shkeli kushtet e përdorimit. Shkruani te contact@smartextract.co nëse është gabim.', notfound: 'Nuk u gjet.',
    permission: 'Aplikacioni nuk ka leje për këtë. Mund ta ndryshoni te cilësimet e telefonit.', picture: 'Kjo fotografi nuk u hap dot.', unknown: 'Diçka shkoi keq. Ju lutemi provoni përsëri.',
  },
};
export const errorText = (e: unknown, lang: Lang) => errors[lang][e instanceof AppError ? e.code : 'unknown'];

export const LangContext = createContext<Lang>('en');
export const useT = () => { const lang = useContext(LangContext); return { t: texts[lang], lang, error: (e: unknown) => errorText(e, lang) }; };
