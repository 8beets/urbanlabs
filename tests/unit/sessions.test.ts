import { describe, expect, it } from 'vitest';
import {
  matchesSessions,
  parseSchedule,
  sessionsMask,
} from '../../src/lib/courses/sessions';

const at = (hour: number, minute = 0) => hour * 60 + minute;
/** Sessions as "day from-to", with ? for unknown times. */
const read = (text: string, onlyDate?: string) =>
  parseSchedule(text, onlyDate).sessions.map(
    ({ day, from, to }) => `${day} ${from ?? '?'}-${to ?? '?'}`,
  );
const mask = (schedule_text: string | null, date: string | null = null) =>
  sessionsMask({ schedule_text, start_date: date, end_date: date });

describe('schedule sessions', () => {
  it.each([
    ["Dimarts d'11.30 a 13 h", 2, at(11, 30), at(13)],
    ['Dilluns,  de 18 a 19.30 h', 1, at(18), at(19, 30)],
    ['DILLUNS 17 a 18.30 h', 1, at(17), at(18, 30)],
    ['Dijous 19:45h a 20:45h', 4, at(19, 45), at(20, 45)],
    ['Dimarts de 19.30 a 20.30 hores', 2, at(19, 30), at(20, 30)],
    ['Dimecres  16:30:00 a 18:30:00', 3, at(16, 30), at(18, 30)],
    ['Jueves, 17:00 (3 horas)', 4, at(17), at(20)],
    ['Dimarts 17:30 h (1 h 30 min)', 2, at(17, 30), at(19)],
    ['Lunes 16:30–18:00', 1, at(16, 30), at(18)],
    ['Miércoles, 10:30h - 11:30h', 3, at(10, 30), at(11, 30)],
    ['sábado · 11:00 - 13:00', 6, at(11), at(13)],
  ])('reads the centres’ format %s', (text, day, from, to) => {
    expect(parseSchedule(text)).toEqual({
      sessions: [{ day, from, to }],
      extra: false,
    });
  });

  it('reads several days and times', () => {
    expect(read('Lunes y miércoles, 19:00 (1 hora)')).toEqual([
      `1 ${at(19)}-${at(20)}`,
      `3 ${at(19)}-${at(20)}`,
    ]);
    expect(
      read('Dimecres de 10.15 h a 11.15 h; Dimecres de 16.30 h a 17.30 h'),
    ).toEqual([
      `3 ${at(10, 15)}-${at(11, 15)}`,
      `3 ${at(16, 30)}-${at(17, 30)}`,
    ]);
    expect(read('De dilluns a dimecres de 9 a 14 h')).toHaveLength(3);
    expect(read('De 18 a 20 h, dijous')).toEqual([`4 ${at(18)}-${at(20)}`]);
  });

  it('reports text the sessions do not cover', () => {
    const monthly = parseSchedule('Sábado 11:30–13:00. 2º sábado de mes');
    expect(monthly.sessions).toHaveLength(1);
    expect(monthly.extra).toBe(true);
    expect(
      parseSchedule('Dimarts de 17.30 a 19 h · C. C. Barri Vell').extra,
    ).toBe(true);
  });

  it('never guesses unknown days or ambiguous hours', () => {
    expect(read('18:00 horas')).toEqual([]);
    expect(read('Horari a concretar')).toEqual([]);
    expect(read('Lunes de 6 a 8')).toEqual(['1 ?-480']);
    expect(read('Dissabte, de 6 a 12 anys')).toEqual(['6 ?-?']);
    // A one-day edition has a known weekday (2026-12-28 is a Monday).
    expect(read('18:00 horas', '2026-12-28')).toEqual([`1 ${at(18)}-?`]);
  });

  it('filters by weekday and part of the day of the same session', () => {
    const schedule = mask('Lunes 09:30–10:30 · Miércoles 19:00–20:30');
    expect(matchesSessions(schedule, 1, '')).toBe(true);
    expect(matchesSessions(schedule, 1, 'morning')).toBe(true);
    expect(matchesSessions(schedule, 1, 'evening')).toBe(false);
    expect(matchesSessions(schedule, 0, 'evening')).toBe(true);
    expect(matchesSessions(schedule, 2, '')).toBe(false);
    expect(matchesSessions(mask('Domingo 18:59 h'), 7, 'afternoon')).toBe(true);
    expect(matchesSessions(mask(null), 0, 'morning')).toBe(false);
    expect(mask('18:00 horas')).toBe(0);
  });
});
