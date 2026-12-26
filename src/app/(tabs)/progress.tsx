import { Pressable, TextInput, View } from 'react-native';
import { DATA } from '../../core/plan.js';
import { streak, tr } from '../../core/schedule';
import { useNow, useStore } from '../../store';
import { FONT, Row, Screen, SUBJECT, T, useColors } from '../../ui/kit';

export default function Progress() {
  const c = useColors();
  const { lang, rtl, all, days, saved, update } = useStore();
  const now = useNow(60000);
  const study = all.filter((b) => b.type === 'study' && !b.movedTo);
  return (
    <Screen>
      <T weight="bold" size={18}>{tr(lang, 'streak', { t: streak(days, saved.done, now) })}</T>
      {Object.keys(DATA.weights).map((s) => {
        const mine = study.filter((b) => b.subject === s);
        const hours = (l: typeof mine) => l.reduce((sum, b) => sum + (b.e - b.s), 0) / 60;
        const done = hours(mine.filter((b) => saved.done[b.id])), total = hours(mine);
        const chapters = [...new Set((saved.chapters[s] ?? '').split('\n').map((x) => x.trim()).filter(Boolean))];
        return (
          <View key={s} style={{ backgroundColor: c.surface, [rtl ? 'borderRightWidth' : 'borderLeftWidth']: 6, borderColor: SUBJECT[s], borderRadius: 8, padding: 12, gap: 8 }}>
            <T weight="semi">{s} {tr(lang, s)}</T>
            <T soft>{tr(lang, 'hours', { a: done.toFixed(1), b: total.toFixed(1) })}</T>
            <View style={{ height: 10, borderRadius: 5, backgroundColor: c.idle, alignItems: rtl ? 'flex-end' : 'flex-start' }}>
              <View style={{ height: 10, borderRadius: 5, width: `${total ? (done / total) * 100 : 0}%`, backgroundColor: SUBJECT[s] }} />
            </View>
            {chapters.map((name) => {
              const key = `${s}|${name}`;
              return (
                <Pressable key={key} accessibilityRole="checkbox" accessibilityState={{ checked: !!saved.ticked[key] }} onPress={() => update((v) => {
                  const ticked = { ...v.ticked };
                  if (ticked[key]) delete ticked[key];
                  else ticked[key] = 1;
                  return { ticked };
                })}>
                  <Row style={{ minHeight: 48 }}>
                    <T size={20}>{saved.ticked[key] ? '☑' : '☐'}</T>
                    <T style={{ flex: 1 }}>{name}</T>
                  </Row>
                </Pressable>
              );
            })}
            <TextInput
              multiline
              defaultValue={saved.chapters[s] ?? ''}
              placeholder={tr(lang, 'chapters')}
              placeholderTextColor={c.soft}
              accessibilityLabel={`${tr(lang, 'chapters')} ${s}`}
              onChangeText={(text) => update((v) => ({ chapters: { ...v.chapters, [s]: text } }))}
              style={{ minHeight: 56, borderWidth: 1, borderColor: c.line, borderRadius: 8, padding: 8, color: c.ink, backgroundColor: c.bg, fontFamily: FONT.regular, textAlign: rtl ? 'right' : 'left', textAlignVertical: 'top' }}
            />
          </View>
        );
      })}
    </Screen>
  );
}
