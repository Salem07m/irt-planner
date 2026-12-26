import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DATA, stamp, hhmm } from '../src/core/plan.js';
import { buildSchedule, upcomingAlerts, EMPTY } from '../src/core/schedule.ts';

const { days, all } = buildSchedule(EMPTY);

test('every day fits 07:00-22:00 without overlaps and keeps Quran, sport and prayers', () => {
  for (const [date, list] of Object.entries(days)) {
    list.forEach((b, i) => {
      assert.ok(b.s >= 420 && b.e <= 1320 && b.e > b.s, date);
      if (i) assert.ok(b.s >= list[i - 1].e, `${date} overlap at ${hhmm(b.s)}`);
    });
    for (const type of ['quran', 'sport']) assert.ok(list.some((b) => b.type === type), `${date} ${type}`);
    assert.equal(list.filter((b) => b.type === 'prayer').length, 4, date);
  }
});

test('no study in weekend private time or after a subject’s last exam', () => {
  for (const b of all.filter((x) => x.type === 'study')) {
    const day = new Date(stamp(b.date, 0)).getUTCDay();
    if (day === 0 || day === 6) assert.ok(b.e <= 900 || b.s >= 1140, b.id);
    const exams = DATA.exams.filter((x) => x.s === b.subject);
    if (exams.length) assert.ok(exams.some((x) => stamp(x.date, x.time) > b.start), b.id);
  }
});

test('every subject is studied during the break', () => {
  const seen = new Set(all.filter((b) => b.type === 'study' && b.date <= DATA.breakEnd).map((b) => b.subject));
  assert.deepEqual([...seen].sort(), Object.keys(DATA.weights).sort());
});

test('alerts stay under the Android limit and are all in the future', () => {
  const now = stamp('2026-12-26', '10:00');
  const list = upcomingAlerts(all, 2, now);
  assert.ok(list.length > 50 && list.length <= 400, String(list.length));
  assert.ok(list.every((a) => a.at > now && a.title && a.body));
});

test('a moved block takes the catch-up slot', () => {
  const from = all.find((b) => b.type === 'study')!;
  const to = all.find((b) => b.type === 'buffer' && b.start > from.start)!;
  const moved = buildSchedule({ ...EMPTY, moves: { [from.id]: to.id } });
  assert.equal(moved.all.find((b) => b.id === to.id)!.subject, from.subject);
});
