import { ReactNode, useMemo } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, TextInput, TextInputProps, TextProps, useColorScheme, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path, Rect } from 'react-native-svg';
import { qr } from './qr';
import { useT } from './strings';

const light = { page: '#FFFFFF', ink: '#0D1B21', muted: '#586770', accent: '#6748C9', soft: '#EEEAFB', line: '#D9D6E4', danger: '#B3261E' };
const dark: typeof light = { page: '#0F0E16', ink: '#F4F4F5', muted: '#A9A9B4', accent: '#B4A0F5', soft: '#231A47', line: '#3A3650', danger: '#FF9C8F' };
export const useTheme = () => (useColorScheme() === 'dark' ? dark : light);

const sizes = { h1: [28, 34, '700'], h2: [19, 26, '700'], body: [17, 25, '400'], small: [15, 21, '400'] } as const;
export function T({ kind = 'body', muted, color, style, ...p }: TextProps & { kind?: keyof typeof sizes; muted?: boolean; color?: string }) {
  const c = useTheme(), [fontSize, lineHeight, fontWeight] = sizes[kind];
  return <Text {...(kind[0] === 'h' && { accessibilityRole: 'header' as const })} {...p} style={[{ fontSize, lineHeight, fontWeight, color: color ?? (muted ? c.muted : c.ink) }, style]} />;
}

export function Button({ label, onPress, kind = 'main', disabled, busy }: { label: string; onPress: () => void; kind?: 'main' | 'soft' | 'plain' | 'danger'; disabled?: boolean; busy?: boolean }) {
  const c = useTheme(), off = disabled || busy;
  const back = kind === 'main' ? '#6748C9' : kind === 'soft' ? c.soft : 'transparent', ink = kind === 'main' ? '#FFFFFF' : kind === 'danger' ? c.danger : kind === 'plain' ? c.accent : c.ink;
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ disabled: !!off, busy: !!busy }} disabled={off} onPress={onPress}
      style={({ pressed }) => ({ minHeight: 52, borderRadius: 14, paddingHorizontal: 18, paddingVertical: 12, flexDirection: 'row', gap: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: back, opacity: disabled ? 0.45 : pressed ? 0.75 : 1 })}>
      {busy && <ActivityIndicator color={ink} />}
      <Text style={{ color: ink, fontSize: 17, fontWeight: '600', textAlign: 'center', flexShrink: 1 }}>{label}</Text>
    </Pressable>
  );
}

export function Field({ label, help, bad, ...p }: TextInputProps & { label: string; help?: string; bad?: boolean }) {
  const c = useTheme();
  return (
    <View style={{ gap: 6 }}>
      <T kind="small" muted={!bad} color={bad ? c.danger : undefined}>{label}</T>
      <TextInput accessibilityLabel={label} accessibilityHint={help} placeholderTextColor={c.muted} {...p}
        style={{ minHeight: p.multiline ? 140 : 50, borderWidth: bad ? 2 : 1, borderColor: bad ? c.danger : c.line, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 17, color: c.ink, textAlignVertical: p.multiline ? 'top' : 'center' }} />
      {help && <T kind="small" muted>{help}</T>}
    </View>
  );
}

export function Check({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  const c = useTheme();
  return (
    <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: on }} aria-checked={on} accessibilityLabel={label} onPress={onPress} style={{ flexDirection: 'row', gap: 12, alignItems: 'center', minHeight: 48 }}>
      <View style={{ width: 26, height: 26, borderRadius: 7, borderWidth: 2, borderColor: on ? '#6748C9' : c.muted, backgroundColor: on ? '#6748C9' : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
        {on && <Svg width={16} height={16} viewBox="0 0 16 16"><Path d="M3 8.5l3.2 3.2L13 5" stroke="#fff" strokeWidth={2.4} fill="none" strokeLinecap="round" strokeLinejoin="round" /></Svg>}
      </View>
      <T style={{ flex: 1 }}>{label}</T>
    </Pressable>
  );
}

export function Tabs<K extends string>({ value, options, onChange }: { value: K; options: [K, string][]; onChange: (k: K) => void }) {
  const c = useTheme();
  return (
    <View accessibilityRole="tablist" style={{ flexDirection: 'row', borderRadius: 12, backgroundColor: c.soft, padding: 4 }}>
      {options.map(([k, label]) => (
        <Pressable key={k} accessibilityRole="tab" accessibilityState={{ selected: k === value }} aria-selected={k === value} onPress={() => onChange(k)} style={{ flex: 1, minHeight: 44, borderRadius: 9, alignItems: 'center', justifyContent: 'center', padding: 6, backgroundColor: k === value ? '#6748C9' : 'transparent' }}>
          <Text style={{ color: k === value ? '#fff' : c.ink, fontWeight: '600', fontSize: 16, textAlign: 'center' }}>{label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

/** A message that is read out by screen readers when it appears. */
export function Notice({ text, bad }: { text: string; bad?: boolean }) {
  const c = useTheme();
  if (!text) return null;
  return <View accessibilityLiveRegion="polite" role={bad ? 'alert' : 'status'} style={{ borderRadius: 12, padding: 14, backgroundColor: c.soft, ...(bad && { borderWidth: 1.5, borderColor: c.danger, backgroundColor: 'transparent' }) }}><T>{text}</T></View>;
}

export function Screen({ title, onBack, right, children }: { title: string; onBack?: () => void; right?: ReactNode; children: ReactNode }) {
  const c = useTheme(), { t } = useT();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.page }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 20, paddingBottom: 48, gap: 16, width: '100%', maxWidth: 560, alignSelf: 'center' }}>
          {(onBack || right) && <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginHorizontal: -10, marginBottom: -8 }}>
            {onBack ? <Pressable accessibilityRole="button" accessibilityLabel={t.back} onPress={onBack} style={{ minHeight: 48, minWidth: 48, paddingHorizontal: 10, flexDirection: 'row', gap: 6, alignItems: 'center' }}>
              <Svg width={20} height={20} viewBox="0 0 20 20"><Path d="M12.5 4L6.5 10l6 6" stroke={c.accent} strokeWidth={2.2} fill="none" strokeLinecap="round" strokeLinejoin="round" /></Svg><T color={c.accent}>{t.back}</T>
            </Pressable> : <View />}
            {right}
          </View>}
          <T kind="h1">{title}</T>
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const c = useTheme();
  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(5,4,12,0.6)' }}>
        <SafeAreaView edges={['bottom']} accessibilityViewIsModal style={{ maxHeight: '92%', width: '100%', maxWidth: 560, alignSelf: 'center', backgroundColor: c.page, borderTopLeftRadius: 22, borderTopRightRadius: 22 }}>
          <ScrollView contentContainerStyle={{ padding: 22, gap: 14 }}><T kind="h2">{title}</T>{children}</ScrollView>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

/** A QR code, always dark on white, because many phones cannot read a light code on dark. */
export function Code({ text, label }: { text: string; label: string }) {
  const [path, n] = useMemo(() => {
    const { size, isDark } = qr(text);
    let d = '';
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
    return [d, size] as const;
  }, [text]);
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={label} style={{ width: '100%', maxWidth: 320, aspectRatio: 1, alignSelf: 'center' }}>
      <Svg width="100%" height="100%" viewBox={`-4 -4 ${n + 8} ${n + 8}`}><Rect x={-4} y={-4} width={n + 8} height={n + 8} rx={2} fill="#fff" /><Path d={path} fill="#0F0E16" /></Svg>
    </View>
  );
}

const ICONS = {
  camera: 'M4 8h3l2-3h6l2 3h3v11H4zM12 10.5a3 3 0 100 6 3 3 0 000-6', picture: 'M4 5h16v14H4zM4 16l5-5 4 4 2-2 5 5M15.5 8.5h.01', link: 'M10 14a4 4 0 006 0l3-3a4 4 0 00-6-6l-1 1M14 10a4 4 0 00-6 0l-3 3a4 4 0 006 6l1-1',
  text: 'M5 6h14M5 10h14M5 14h14M5 18h8', code: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2M20 14v6h-4', person: 'M12 12a4 4 0 100-8 4 4 0 000 8M4 20c1-4 4-6 8-6s7 2 8 6', pen: 'M4 20l1-5L16 4l4 4L9 19z', gear: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4',
};
export function Row({ icon, label, onPress }: { icon: keyof typeof ICONS; label: string; onPress: () => void }) {
  const c = useTheme();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 16, minHeight: 60, paddingVertical: 8, borderBottomWidth: 1, borderColor: c.line, opacity: pressed ? 0.6 : 1 })}>
      <Icon name={icon} /><T style={{ flex: 1, fontWeight: '600' }}>{label}</T>
    </Pressable>
  );
}
export const Icon = ({ name }: { name: keyof typeof ICONS }) => <Svg width={26} height={26} viewBox="0 0 24 24"><Path d={ICONS[name]} stroke={useTheme().accent} strokeWidth={1.8} fill="none" strokeLinecap="round" strokeLinejoin="round" /></Svg>;

