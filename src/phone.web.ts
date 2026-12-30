// The web version is only for trying the screens on a computer: a browser has no secure storage.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { cardStore, Files } from './store';

const files: Files = { get: (k) => AsyncStorage.getItem(k), set: (k, v) => AsyncStorage.setItem(k, v), remove: (k) => AsyncStorage.removeItem(k) };
export const store = cardStore(files, files, (n) => crypto.getRandomValues(new Uint8Array(n)));
