import { useState } from 'react';
import { View } from 'react-native';
import { addDays, stamp } from '../../core/plan.js';
import { clampDate, longDate, today, weekday } from '../../core/schedule';
import { useStore } from '../../store';
import { DayList } from '../../ui/DayList';
import { Button, Frame, Row, Screen, T } from '../../ui/kit';

export default function Week() {
  const { lang, rtl, days } = useStore();
  const [selected, setSelected] = useState(() => clampDate(today(Date.now())));
  const monday = addDays(selected, -((new Date(stamp(selected, 0)).getUTCDay() + 6) % 7));
  return (
    <Screen>
      <Row style={{ justifyContent: 'space-between' }}>
        <Button compact label={rtl ? '›' : '‹'} a11y="-7" onPress={() => setSelected(clampDate(addDays(selected, -7)))} />
        <T weight="bold" size={18}>{longDate(lang, selected)}</T>
        <Button compact label={rtl ? '‹' : '›'} a11y="+7" onPress={() => setSelected(clampDate(addDays(selected, 7)))} />
      </Row>
      <Row style={{ gap: 4 }}>
        {[0, 1, 2, 3, 4, 5, 6].map((i) => {
          const d = addDays(monday, i);
          return (
            <View key={d} style={{ flex: 1, opacity: days[d] ? 1 : 0.3 }}>
              <Button compact label={String(+d.slice(8))} a11y={`${weekday(lang, d)} ${+d.slice(8)}`} primary={d === selected} onPress={() => days[d] && setSelected(d)} />
            </View>
          );
        })}
      </Row>
      <Frame list={days[selected]} />
      <DayList list={days[selected]} />
    </Screen>
  );
}
