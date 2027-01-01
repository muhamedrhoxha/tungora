# Tungora: free digital business card

An app for Android and iPhone. Make a business card, and people save your contact by scanning a QR code or touching an NFC tag. They need no app. Made by [Smart Extract](https://smartextract.co/). "Tung" is Albanian for "hi", "ora" for "the hour".

- **Fill it in** from a photo of a paper card, a website, pasted text, a contact QR code or a contact on the phone, or by hand.
- **Private first.** Cards stay on the phone until you tap Publish. No account, no ads, no trackers. The app asks before anything goes to Google's Gemini.
- **Two codes.** One opens the published card and stays valid when details change. The other holds the contact itself and works without internet.
- **PDF for printing.** A two-sided business card for a print shop, made on the phone. Phone numbers and email stay off the paper; the code opens the current ones.
- English and Albanian.

## Run it

```
npm install
npm test
npm run typecheck
npx expo run:android     # or run:ios on a Mac
```

NFC and picking a contact need a real phone and a build of the app; Expo Go does not have the NFC part.

To look at the screens in a browser: `npm run web`. The app talks to our server; to use another one, set `EXPO_PUBLIC_SERVER`. The code of the server is not published. `test/screens.cjs` goes through all screens and needs that server on the same computer, so it is only for us.

`eas.json` is for the versions in the stores, built with Expo: put the project id that `eas init` prints into `.env` as `EAS_PROJECT_ID`.

## Where things are

`src/name.json` name · `src/brand.ts` server address · `src/strings.ts` all texts · `src/store.ts` cards on the phone · `src/api.ts` everything that is ever sent · `src/print.ts` the printed card · `src/card.ts` and `src/vcard.ts` rules shared with the server.

## Licence

Tungora is open source under the [Apache License 2.0](LICENSE). You may use, change and share the code, also commercially, under the terms of the licence. See also [NOTICE](NOTICE).

The licence does not cover the names "Tungora" and "Smart Extract", their logos or the app icon. If you publish your own version, please give it:

- another name and icon (`src/name.json`, `assets/`),
- another app id (`APP_ID` in `app.config.ts`),
- your own server (`EXPO_PUBLIC_SERVER`), not ours. The code of our server is not part of this repository.
