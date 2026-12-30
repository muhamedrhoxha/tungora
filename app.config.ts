import type { ExpoConfig } from 'expo/config';
import { name } from './src/name.json';

// Permanent after the first store upload: never change it. It does not contain the name, so the name can still change.
const APP_ID = 'co.smartextract.card';
const text = {
  camera: 'Take a photo of a business card, or scan a contact QR code.',
  photos: 'Choose a picture for your card.',
  contacts: 'Fill in your card from a contact you pick.',
  nfc: 'Write the address of your card to an NFC tag.',
};

const config: ExpoConfig = {
  name,
  slug: 'card-app',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'automatic',
  locales: { sq: './assets/sq.json' },
  ios: {
    supportsTablet: true, bundleIdentifier: APP_ID, config: { usesNonExemptEncryption: false },
    infoPlist: { CFBundleAllowMixedLocalizations: true },
  },
  android: {
    package: APP_ID,
    allowBackup: false, // the keys do not survive a move to another phone, the recovery codes do
    adaptiveIcon: { backgroundColor: '#0F0E16', foregroundImage: './assets/android-icon-foreground.png' },
    blockedPermissions: ['android.permission.RECORD_AUDIO', 'android.permission.WRITE_CONTACTS', 'android.permission.READ_EXTERNAL_STORAGE', 'android.permission.WRITE_EXTERNAL_STORAGE', 'android.permission.SYSTEM_ALERT_WINDOW'],
  },
  web: { favicon: './assets/favicon.png', output: 'single' },
  extra: process.env.EAS_PROJECT_ID ? { eas: { projectId: process.env.EAS_PROJECT_ID } } : {},
  plugins: [
    ['expo-camera', { cameraPermission: text.camera, microphonePermission: false, recordAudioAndroid: false }],
    ['expo-image-picker', { photosPermission: text.photos, cameraPermission: text.camera, microphonePermission: false }],
    ['expo-contacts', { contactsPermission: text.contacts }],
    ['react-native-nfc-manager', { nfcPermission: text.nfc, includeNdefEntitlement: false }], // Apple refuses uploads with NDEF in this list; writing tags needs only TAG
    ['expo-secure-store', { faceIDPermission: false }],
    'expo-localization',
  ],
};
export default config;
