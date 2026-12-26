import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useColorScheme, View, type TextProps, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Block } from '../core/plan.js';
import { tr } from '../core/schedule';
import { useStore } from '../store';

const light = { bg: '#eef2f5', surface: '#ffffff', ink: '#132033', soft: '#4c5b70', line: '#d3dbe4', accent: '#1b2d5c', onAccent: '#ffffff', idle: '#c5ced9' };
const dark: typeof light = { bg: '#0f1826', surface: '#182436', ink: '#e9eef5', soft: '#a5b4c8', line: '#2b3a52', accent: '#a9c1ff', onAccent: '#0f1826', idle: '#3a4a63' };
export const useColors = () => (useColorScheme() === 'dark' ? dark : light);

export const SUBJECT: Record<string, string> = {
  IRT31: '#8a6d3b', IRT32: '#7b4fc4', IRT33: '#0d8577', IRT34: '#d0661a', IRT35: '#2f62d9',
  IRT36: '#b8396f', IRT37: '#4d7c1f', IRT38: '#0b7fa8', ENG: '#b23b3b',
};

export const FONT = { regular: 'Plex', semi: 'PlexSemi', bold: 'PlexBold' };

export function T({ weight = 'regular', size = 16, soft, color, style, ...rest }: TextProps & { weight?: keyof typeof FONT; size?: number; soft?: boolean; color?: string }) {
  const c = useColors();
  const { rtl } = useStore();
  return (
    <Text
      {...rest}
      style={[{ fontFamily: FONT[weight], fontSize: size, lineHeight: size * 1.6, color: color ?? (soft ? c.soft : c.ink), textAlign: rtl ? 'right' : 'left', writingDirection: rtl ? 'rtl' : 'ltr' }, style]}
    />
  );
}

/** A row that reads from the right in Arabic. */
export function Row({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  const { rtl } = useStore();
  return <View style={[{ flexDirection: rtl ? 'row-reverse' : 'row', alignItems: 'center', gap: 8 }, style]}>{children}</View>;
}

export function Button({ label, onPress, primary, a11y, compact }: { label: string; onPress: () => void; primary?: boolean; a11y?: string; compact?: boolean }) {
  const c = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={a11y ?? label}
      accessibilityState={{ selected: !!primary }}
      onPress={onPress}
      style={({ pressed }) => [s.button, compact && s.compact, { backgroundColor: primary ? c.accent : c.surface, borderColor: primary ? c.accent : c.line, opacity: pressed ? 0.7 : 1 }]}
    >
      <T weight={primary ? 'semi' : 'regular'} color={primary ? c.onAccent : c.ink} style={{ textAlign: 'center' }}>{label}</T>
    </Pressable>
  );
}

export function Screen({ children }: { children: ReactNode }) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const { lang, update } = useStore();
  return (
    <ScrollView style={{ backgroundColor: c.bg }} contentContainerStyle={{ padding: 16, paddingTop: insets.top + 12, paddingBottom: 32, gap: 12 }} keyboardShouldPersistTaps="handled">
      <Row style={{ justifyContent: 'space-between' }}>
        <T weight="bold" size={20} accessibilityRole="header">{tr(lang, 'title')}</T>
        <View style={{ flexDirection: 'row', gap: 4 }}>
          {(['EN', 'FR', 'ع'] as const).map((l, i) => (
            <Button key={l} compact label={l} a11y={['English', 'Français', 'العربية'][i]} primary={lang === i} onPress={() => update(() => ({ lang: i as 0 | 1 | 2 }))} />
          ))}
        </View>
      </Row>
      {children}
    </ScrollView>
  );
}

/** The day as a time-division frame: one slot per block, width = duration. Time always runs left to right. */
export function Frame({ list, now }: { list: Block[]; now?: number }) {
  const c = useColors();
  const { saved } = useStore();
  const x = (m: number) => `${(m - 420) / 9}%` as const;
  const date = list[0]?.date;
  const d = now ? new Date(now) : null;
  const m = d && d.toISOString().slice(0, 10) === date ? d.getUTCHours() * 60 + d.getUTCMinutes() : -1;
  return (
    <View importantForAccessibility="no-hide-descendants">
      <View style={{ height: 56, direction: 'ltr' }}>
        {list.map((b) => (
          <View
            key={b.id}
            style={{
              position: 'absolute', bottom: 0, left: x(b.s), width: `${(b.e - b.s) / 9 - 0.5}%`,
              height: b.type === 'study' || b.type === 'exam' ? '100%' : b.type === 'class' ? '55%' : '22%',
              backgroundColor: b.type === 'study' ? SUBJECT[b.subject!] : b.type === 'exam' ? c.ink : c.idle,
              opacity: saved.done[b.id] ? 0.35 : 1, borderTopLeftRadius: 4, borderTopRightRadius: 4,
            }}
          />
        ))}
        {m >= 420 && m <= 1320 && <View style={{ position: 'absolute', top: -4, bottom: -4, left: x(m), width: 3, backgroundColor: c.ink }} />}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', direction: 'ltr' }}>
        {['07', '10', '13', '16', '19', '22'].map((h) => <T key={h} size={12} soft>{h}</T>)}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  button: { minHeight: 48, minWidth: 48, borderWidth: 1, borderRadius: 10, paddingHorizontal: 14, justifyContent: 'center', alignItems: 'center' },
  compact: { paddingHorizontal: 8 },
});
