import { useState } from 'react';
import { Vibration, View } from 'react-native';
import { hhmm } from '../../core/plan.js';
import { blockName, clampDate, duration, longDate, today, tr } from '../../core/schedule';
import { useNow, useStore } from '../../store';
import { DayList } from '../../ui/DayList';
import { Button, Frame, Row, Screen, SUBJECT, T, useColors } from '../../ui/kit';

const HOUR = 60 * 6e4, FOCUS = 50 * 6e4;

export default function Today() {
  const c = useColors();
  const now = useNow();
  const { lang, days, all, saved, update } = useStore();
  const [message, setMessage] = useState('');
  const date = clampDate(today(now));
  const b = days[today(now)]?.find((x) => x.end > now && !x.movedTo);
  const chapter = b?.subject
    ? (saved.chapters[b.subject] ?? '').split('\n').map((x) => x.trim()).find((x) => x && !saved.ticked[`${b.subject}|${x}`])
    : undefined;
  const elapsed = saved.sprint ? now - saved.sprint : null;
  const running = elapsed !== null && elapsed < HOUR;
  const left = running ? Math.ceil(((elapsed < FOCUS ? FOCUS : HOUR) - elapsed) / 1000) : 0;

  function startStop() {
    Vibration.vibrate(50);
    update(() => ({ sprint: running ? null : Date.now() }));
  }

  function move() {
    if (!b) return;
    const slot = all.filter((x) => x.type === 'buffer' && x.start > Math.max(now, b.start)).sort((a, z) => a.start - z.start)[0];
    if (!slot) return setMessage(tr(lang, 'nofree'));
    update((s) => {
      const done = { ...s.done };
      delete done[b.id];
      return { done, moves: { ...s.moves, [b.id]: slot.id } };
    });
    setMessage(tr(lang, 'moved', { t: `${longDate(lang, slot.date)} ${hhmm(slot.s)}` }));
  }

  return (
    <Screen>
      <Frame list={days[date]} now={now} />
      <View style={{ backgroundColor: c.surface, borderTopWidth: 6, borderColor: b?.subject ? SUBJECT[b.subject] : c.accent, borderBottomLeftRadius: 16, borderBottomRightRadius: 16, padding: 16, gap: 8 }}>
        {!days[today(now)] ? (
          <T>{tr(lang, 'outside')}</T>
        ) : !b ? (
          <T weight="bold" size={22}>{tr(lang, 'nothing')}</T>
        ) : (
          <>
            <T soft>
              {tr(lang, b.start <= now ? 'now' : 'next')}, {hhmm(b.s)}–{hhmm(b.e)}, {b.start <= now ? tr(lang, 'left', { t: duration(b.end - now) }) : tr(lang, 'startsIn', { t: duration(b.start - now) })}
            </T>
            <T weight="bold" size={28} accessibilityRole="header">{blockName(lang, b)}</T>
            {chapter && <T weight="semi">{tr(lang, 'chapter', { t: chapter })}</T>}
            {b.method && <T>{tr(lang, b.method)}</T>}
            {running && (
              <T weight="bold" size={24} style={{ fontVariant: ['tabular-nums'] }}>
                {tr(lang, elapsed < FOCUS ? 'focus' : 'rest', { t: `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` })}
              </T>
            )}
            {b.type === 'study' && (
              <Row style={{ flexWrap: 'wrap', marginTop: 8 }}>
                <Button primary label={tr(lang, running ? 'stop' : 'sprint')} onPress={startStop} />
                <Button label={tr(lang, saved.done[b.id] ? 'undo' : 'done')} onPress={() => update((s) => {
                  const done = { ...s.done };
                  if (done[b.id]) delete done[b.id];
                  else done[b.id] = 1;
                  return { done };
                })} />
                <Button label={tr(lang, 'move')} onPress={move} />
              </Row>
            )}
          </>
        )}
        {!!message && <T weight="semi" accessibilityLiveRegion="polite">{message}</T>}
      </View>
      <T weight="bold" size={18}>{longDate(lang, date)}</T>
      <DayList list={days[date]} />
    </Screen>
  );
}
