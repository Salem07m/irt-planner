import { Tabs } from 'expo-router';
import Svg, { Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { tr } from '../../core/schedule';
import { useStore } from '../../store';
import { FONT, useColors } from '../../ui/kit';

const TABS = [
  { name: 'index', key: 'today', path: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2' },
  { name: 'week', key: 'week', path: 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5' },
  { name: 'exams', key: 'exams', path: 'M6 3h9l4 4v14H6zM9 12h7M9 16h7' },
  { name: 'progress', key: 'progress', path: 'M5 20v-7M12 20V5M19 20v-10' },
  { name: 'settings', key: 'settings', path: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4' },
];

export default function TabsLayout() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const { lang, rtl } = useStore();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: c.accent,
        tabBarInactiveTintColor: c.soft,
        tabBarLabelStyle: { fontFamily: FONT.semi, fontSize: 12 },
        tabBarStyle: { backgroundColor: c.surface, borderTopColor: c.line, height: 68 + insets.bottom, paddingTop: 6, paddingBottom: insets.bottom + 6 },
      }}
    >
      {(rtl ? [...TABS].reverse() : TABS).map((t) => (
        <Tabs.Screen
          key={t.name}
          name={t.name}
          options={{
            title: tr(lang, t.key),
            tabBarIcon: ({ color }) => (
              <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
                <Path d={t.path} stroke={String(color)} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
              </Svg>
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
