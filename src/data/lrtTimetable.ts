import { branches } from './lrtFares';
import * as weekend from './lrtWeekend';
import { toDukuhAtas as fromHarjamukti, toHarjamukti } from './lrtCibubur';
import { toDukuhAtas as fromJatimulya, toJatimulya } from './lrtBekasi';

export type ScheduleMode = 'weekday' | 'holiday';

// WIB is UTC+7 year round. Read the shifted instant in UTC so the visitor's
// local time zone cannot change which day's departures are shown.
export function scheduleNow(now: Date) {
  const wib = new Date(now.getTime() + 7 * 60 * 60 * 1000);
  const day = wib.getUTCDay();
  const mode: ScheduleMode = day === 0 || day === 6 ? 'holiday' : 'weekday';
  return { mode, minute: wib.getUTCHours() * 60 + wib.getUTCMinutes() };
}

type Departure = {
  minute: number;
  destination: string;
  scheduledArrival: number | null;
  transfer?: { arrival: number; departure: number; destination: string };
  alternateMinute?: number;
};

const [cibubur, bekasi] = branches;
const cawang = 7;
export const transferMinutes = 3;
const services = [
  { stops: cibubur, trips: { weekday: toHarjamukti, holiday: weekend.toHarjamukti }, destination: 'Harjamukti' },
  { stops: bekasi, trips: { weekday: toJatimulya, holiday: weekend.toJatimulya }, destination: 'Jatimulya' },
  { stops: [...cibubur].reverse(), trips: { weekday: fromHarjamukti, holiday: weekend.fromHarjamukti }, destination: 'Dukuh Atas BSI' },
  { stops: [...bekasi].reverse(), trips: { weekday: fromJatimulya, holiday: weekend.fromJatimulya }, destination: 'Dukuh Atas BSI' },
];

function directDepartures(from: number, to: number | null, mode: ScheduleMode, fromMinute: number): Departure[] {
  const rows: Departure[] = [];
  for (const { stops, trips, destination } of services) {
    const start = stops.indexOf(from);
    const end = to === null ? null : stops.indexOf(to);
    if (start < 0 || start === stops.length - 1 || (end !== null && end <= start)) continue;
    for (const trip of trips[mode]) {
      const minute = trip[start];
      if (minute === null || minute < fromMinute) continue;
      rows.push({
        minute,
        destination,
        scheduledArrival: end === null ? null : trip[end],
        alternateMinute: trips[mode] === toJatimulya && start === 0 && minute === 14 * 60 + 22
          ? 14 * 60 + 23 : undefined,
      });
    }
  }
  return rows.sort((a, b) => a.minute - b.minute);
}

function connectingDepartures(from: number, to: number, mode: ScheduleMode, fromMinute: number, count: number) {
  const onward = directDepartures(cawang, to, mode, fromMinute);
  const rows: Departure[] = [];
  for (const first of directDepartures(from, cawang, mode, fromMinute)) {
    if (rows.length >= count) break;
    const arrival = first.scheduledArrival;
    if (arrival == null) continue;
    const next = onward.find(row => row.minute >= arrival + transferMinutes);
    if (!next) continue;
    rows.push({
      ...first,
      scheduledArrival: next.scheduledArrival,
      transfer: { arrival, departure: next.minute, destination: next.destination },
    });
  }
  return rows;
}

export function departuresFor(station: number, mode: ScheduleMode, fromMinute: number, target: number | null, count = 3) {
  const viaCawang = target !== null && !branches.some(line => line.includes(station) && line.includes(target));
  const departures = viaCawang
    ? connectingDepartures(station, target, mode, fromMinute, count)
    : directDepartures(station, target, mode, fromMinute).slice(0, count);
  return { departures, viaCawang };
}

export function formatClock(absoluteMinute: number) {
  const minute = ((absoluteMinute % 1440) + 1440) % 1440;
  return `${String(Math.floor(minute / 60)).padStart(2, '0')}.${String(minute % 60).padStart(2, '0')}`;
}

export function scheduleLabel(mode: ScheduleMode) {
  return mode === 'holiday' ? 'Akhir pekan' : 'Hari kerja';
}
