import { View } from 'react-native';
import { addDays, DATA, stamp } from '../../core/plan.js';
import { longDate, today, tr } from '../../core/schedule';
import { useNow, useStore } from '../../store';
import { Button, Row, Screen, SUBJECT, T, useColors } from '../../ui/kit';

const TIMES = ['08:00', '09:45', '11:30', '15:10', '17:00'];

export default function Exams() {
  const c = useColors();
  const now = useNow(60000);
  const { lang, exams, update } = useStore();
  const set = (id: string, date: string, time: string) => {
    if (date < DATA.start || date > DATA.end) return;
    update((s) => ({ dates: { ...s.dates, [id]: { date, time } } }));
  };
  return (
    <Screen>
      <T weight="bold" size={18}>{tr(lang, 'exams')}</T>
      {[...exams].sort((a, b) => stamp(a.date, a.time) - stamp(b.date, b.time)).map((x) => {
        const n = Math.round((stamp(x.date, 0) - stamp(today(now), 0)) / 864e5);
        const when = stamp(x.date, x.time) + 54e5 < now ? tr(lang, 'past_') : n === 0 ? tr(lang, 'todayExam') : tr(lang, 'inDays', { t: n });
        return (
          <View key={x.id} style={{ backgroundColor: c.surface, [lang === 2 ? 'borderRightWidth' : 'borderLeftWidth']: 6, borderColor: SUBJECT[x.s], borderRadius: 8, padding: 12, gap: 6 }}>
            <T weight="semi">{tr(lang, x.s)}: {tr(lang, x.kind)}</T>
            <T soft>{when}. {longDate(lang, x.date)}, {x.time}</T>
            {!x.sure && <T soft>{tr(lang, 'unsure')}</T>}
            <Row style={{ flexWrap: 'wrap' }}>
              <Button label="− 1" a11y={tr(lang, 'earlier')} onPress={() => set(x.id, addDays(x.date, -1), x.time)} />
              <Button label="+ 1" a11y={tr(lang, 'later')} onPress={() => set(x.id, addDays(x.date, 1), x.time)} />
              <Button label={x.time} a11y={`${tr(lang, 'time')} ${x.time}`} onPress={() => set(x.id, x.date, TIMES[(TIMES.indexOf(x.time) + 1) % TIMES.length])} />
            </Row>
          </View>
        );
      })}
    </Screen>
  );
}
