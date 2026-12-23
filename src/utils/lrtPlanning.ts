import { scheduleNow } from './lrtSchedule';

// National holidays only, excluding collective leave. Sources:
// https://www.setneg.go.id/baca/index/inilah_skb_3_menteri_libur_nasional_dan_cuti_bersama_2026
// https://www.setneg.go.id/baca/index/inilah_skb_3_menteri_libur_nasional_dan_cuti_bersama_2027/
const holidays: Record<string, string[]> = {
  '2026': ['01-01', '01-16', '02-17', '03-19', '03-21', '03-22', '04-03', '04-05',
    '05-01', '05-14', '05-27', '05-31', '06-01', '06-16', '08-17', '08-25', '12-25'],
  '2027': ['01-01', '01-05', '02-06', '03-08', '03-10', '03-11', '03-26', '03-28',
    '05-01', '05-06', '05-17', '05-20', '06-01', '06-06', '08-15', '08-17', '12-25', '12-26'],
};

export function planAt(instant: Date) {
  const { mode, minute } = scheduleNow(instant);
  const wib = new Date(instant.getTime() + 7 * 3600000).toISOString();
  const year = holidays[wib.slice(0, 4)];
  const nationalHoliday = year?.includes(wib.slice(5, 10)) ?? false;
  const service = nationalHoliday ? 'holiday' : mode;
  // Fare period follows station entry time, even when the train leaves later.
  const peak = service === 'weekday' &&
    ((minute >= 360 && minute < 540) || (minute >= 960 && minute < 1200));
  return {
    date: wib.slice(0, 10), time: wib.slice(11, 16), minute, peak,
    mode: service, nationalHoliday, calendarKnown: !!year,
  } as const;
}
