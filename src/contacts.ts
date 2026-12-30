import { Platform } from 'react-native';
import * as Contacts from 'expo-contacts/legacy';
import { Card, cleanCard } from './card';
import { AppError } from './strings';

/** Shows the phone's own list. The app reads only the contact that is picked. */
export async function pickContact(): Promise<Card | null> {
  // The iPhone needs no permission for this. Android does, to read the one that was picked.
  if (Platform.OS === 'android' && !(await Contacts.requestPermissionsAsync()).granted) throw new AppError('permission');
  const p = await Contacts.presentContactPickerAsync();
  if (!p) return null;
  const phones = (p.phoneNumbers ?? []).map((n) => n.number ?? ''), place = p.addresses?.[0], web = (p.urlAddresses ?? []).map((u) => u.url ?? '');
  return cleanCard({
    firstName: p.firstName ?? '', lastName: p.lastName ?? '', title: p.jobTitle ?? '', company: p.company ?? '',
    phone: phones[0], phone2: phones.find((n) => n.replace(/\D/g, '') !== (phones[0] ?? '').replace(/\D/g, '')), email: p.emails?.[0]?.email,
    website: web[0], links: web.slice(1).map((url) => ({ label: '', url })),
    street: place?.street, city: [place?.postalCode, place?.city].filter(Boolean).join(' '), country: place?.country,
  });
}
