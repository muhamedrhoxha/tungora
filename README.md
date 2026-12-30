# Tungora: free digital business card

An app for Android and iPhone. Make a business card, and people save your contact by scanning a QR code or touching an NFC tag. They need no app. Made by [Smart Extract](https://smartextract.co/). "Tung" is Albanian for "hi", "ora" for "the hour".

- **Fill it in** from a photo of a paper card, a website, pasted text, a contact QR code or a contact on the phone, or by hand.
- **Private first.** Cards stay on the phone until you tap Publish. No account, no ads, no trackers. The app asks before anything goes to Google's Gemini.
- **Two codes.** One opens the published card and stays valid when details change. The other holds the contact itself and works without internet.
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

`src/name.json` name · `src/brand.ts` server address · `src/strings.ts` all texts · `src/store.ts` cards on the phone · `src/api.ts` everything that is ever sent · `src/card.ts` and `src/vcard.ts` rules shared with the server.

## Licence

The source is available under the [PolyForm Noncommercial License 1.0.0](LICENSE.md): you may read, change and share it for any noncommercial purpose. It is not open source in the strict sense, because commercial use of the code needs our permission. Using the app itself for your business is free and allowed.

The names "Smart Extract" and that of the app, their logos and the app icon are not part of the licence. If you publish a changed version, give it your own name and icon, and your own server.
