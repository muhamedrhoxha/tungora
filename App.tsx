import { useEffect, useState } from 'react';
import { BackHandler, Image, Linking, Pressable, View } from 'react-native';
import { getLocales } from 'expo-localization';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { COMPANY_SITE } from './src/brand';
import { Card, cardName, fullName } from './src/card';
import { Edit } from './src/Edit';
import { Make } from './src/Make';
import { store } from './src/phone';
import { Settings } from './src/Settings';
import { Show, sync } from './src/Show';
import { MyCard } from './src/store';
import { Lang, LangContext, useT } from './src/strings';
import { Button, Icon, Screen, T, useTheme } from './src/ui';

type Place = { at: 'home' | 'make' | 'settings' } | { at: 'show'; uid: string } | { at: 'edit'; uid?: string; start: Card; photo: string; check: boolean };

export default function App() {
  const [lang, setLang] = useState<Lang>(getLocales()[0]?.languageCode === 'sq' ? 'sq' : 'en');
  const [cards, setCards] = useState<MyCard[] | null>(null), [place, setPlace] = useState<Place>({ at: 'home' });
  const load = async () => setCards(await store.all());
  useEffect(() => { store.setting('lang').then((l) => { if (l === 'en' || l === 'sq') setLang(l); }); load(); }, []);
  const home = () => setPlace({ at: 'home' });
  useEffect(() => { // Android's back button. The edit screen has its own, to ask first.
    if (place.at === 'home' || place.at === 'edit') return;
    const h = BackHandler.addEventListener('hardwareBackPress', () => { home(); return true; });
    return () => h.remove();
  }, [place]);

  const mine = place.at === 'show' ? cards?.find((c) => c.uid === place.uid) : undefined;
  const saved = async (card: Card, photo: string) => {
    if (place.at !== 'edit') return;
    const old = cards?.find((c) => c.uid === place.uid);
    let c = old ? await store.save({ ...old, card, photo, waiting: !!old.id }) : await store.add(card, photo);
    if (c.id) c = await sync(c).catch(() => c); // no connection: the card screen offers to try again
    await load(); setPlace({ at: 'show', uid: c.uid });
  };
  return (
    <SafeAreaProvider>
      <LangContext.Provider value={lang}>
        <StatusBar style="auto" />
        {cards === null ? null
          : place.at === 'make' ? <Make onBack={home} onFilled={(start, check) => setPlace({ at: 'edit', start, photo: '', check })} />
          : place.at === 'edit' ? <Edit start={place.start} startPhoto={place.photo} check={place.check} online={!!cards.find((c) => c.uid === place.uid)?.id} onBack={() => setPlace(place.uid ? { at: 'show', uid: place.uid } : { at: 'home' })} onSave={saved} />
          : place.at === 'settings' ? <Settings cards={cards} onBack={home} onLang={(l) => { setLang(l); store.setSetting('lang', l); }} onRestored={async (c) => { await load(); setPlace({ at: 'show', uid: c.uid }); }} />
          : mine ? <Show key={mine.uid} mine={mine} onBack={home} onChange={load} onGone={async () => { await load(); home(); }} onEdit={() => setPlace({ at: 'edit', uid: mine.uid, start: mine.card, photo: mine.photo, check: false })} />
          : <Home cards={cards} go={setPlace} />}
      </LangContext.Provider>
    </SafeAreaProvider>
  );
}

function Home({ cards, go }: { cards: MyCard[]; go: (p: Place) => void }) {
  const { t } = useT(), c = useTheme();
  const settings = <Pressable accessibilityRole="button" accessibilityLabel={t.settings} onPress={() => go({ at: 'settings' })} style={{ minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' }}><Icon name="gear" /></Pressable>;
  return (
    <Screen title={cards.length ? t.myCards : t.tagline} right={settings}>
      {!cards.length && <T muted>{t.intro}</T>}
      {cards.map((m) => (
        <Pressable key={m.uid} accessibilityRole="button" onPress={() => go({ at: 'show', uid: m.uid })} style={({ pressed }) => ({ backgroundColor: '#0F0E16', borderWidth: 1, borderColor: c.line, borderRadius: 18, padding: 20, gap: 16, flexDirection: 'row', alignItems: 'center', opacity: pressed ? 0.8 : 1 })}>
          {!!m.photo && <Image accessible={false} source={{ uri: `data:image/jpeg;base64,${m.photo}` }} style={{ width: 64, height: 64, borderRadius: 12 }} />}
          <View style={{ flex: 1, gap: 2 }}>
            <T kind="h2" color="#F4F4F5" accessibilityRole="text">{cardName(m.card)}</T>
            {!!m.card.title && <T kind="small" color="#C4C4CA">{m.card.title}</T>}{!!fullName(m.card) && !!m.card.company && <T kind="small" color="#C4C4CA">{m.card.company}</T>}
            <T kind="small" color="#B4A0F5" style={{ marginTop: 6 }}>{m.waiting ? t.waiting : m.id ? t.online : t.onPhone}</T>
          </View>
        </Pressable>
      ))}
      <Button label={t.newCard} onPress={() => go({ at: 'make' })} />
      <Button kind="plain" label={t.free} onPress={() => Linking.openURL(COMPANY_SITE)} />
    </Screen>
  );
}
