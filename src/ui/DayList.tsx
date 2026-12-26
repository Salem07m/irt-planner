import { View } from 'react-native';
import { hhmm, type Block } from '../core/plan.js';
import { blockName, duration, longDate, tr } from '../core/schedule';
import { useStore } from '../store';
import { Button, Row, SUBJECT, T, useColors } from './kit';

export function DayList({ list }: { list: Block[] }) {
  const c = useColors();
  const { lang, saved, update } = useStore();
  const toggle = (id: string) =>
    update((s) => {
      const done = { ...s.done };
      if (done[id]) delete done[id];
      else done[id] = 1;
      return { done };
    });
  return (
    <View>
      {list.map((b) => {
        const study = b.type === 'study';
        const done = !!saved.done[b.id];
        const sub = !study ? null : b.movedTo
          ? tr(lang, 'moved', { t: `${longDate(lang, b.movedTo.date)} ${hhmm(b.movedTo.s)}` })
          : `${b.subject}, ${duration(b.end - b.start)}`;
        return (
          <Row key={b.id} style={{ paddingVertical: 8, borderBottomWidth: 1, borderColor: c.line, gap: 10 }}>
            <T size={14} soft style={{ width: 46, fontVariant: ['tabular-nums'] }}>{hhmm(b.s)}</T>
            <View style={{ width: 6, alignSelf: 'stretch', borderRadius: 3, backgroundColor: study ? SUBJECT[b.subject!] : c.idle }} />
            <View style={{ flex: 1 }}>
              <T weight={study ? 'semi' : 'regular'} style={done ? { textDecorationLine: 'line-through' } : undefined}>{blockName(lang, b)}</T>
              {sub && <T size={14} soft>{sub}</T>}
            </View>
            {study && !b.movedTo && <Button compact label={done ? '✓' : '○'} a11y={`${tr(lang, done ? 'undo' : 'done')}: ${blockName(lang, b)} ${hhmm(b.s)}`} onPress={() => toggle(b.id)} />}
          </Row>
        );
      })}
    </View>
  );
}
