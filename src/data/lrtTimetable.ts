import { branches } from './lrtFares';
import { weekendDukuhAtas } from './lrtDukuhAtas';
import { toDukuhAtas as fromHarjamukti, toHarjamukti } from './lrtCibubur';
import { toDukuhAtas as fromJatimulya, toJatimulya } from './lrtBekasi';

export type ScheduleMode = 'weekday' | 'holiday';

// Station-only lists from Setiabudi onwards. Dukuh Atas uses the two
// destination boards instead of the combined list from the website.
// Each string uses a two-character base-36 first departure followed by
// one base-36 minute delta for every later departure.
const weekendTimetables = [
  '', // Dukuh Atas is handled separately.
  'ae7372737273727372737273727372737273727372737273432533252325332523253325232533252325332523253325232533252325332523253325232533252325332523253325232533252325332523253325232533252325332523253325232533252325332523253325232533528182818281828182818281828182818281828182818281j',
  'aa8925392539253925392539253925392539253925392537234351434143514341435143414351434143514341435143414351434143514341435143414351434143514341435143414351434143514341435143414351434143514341435143414351434143514341435143414354172638263826382638263826382638263826382638263826d',
  'a87c343934393439343934393439343934393439343934345352343325323433253234332532343325323433253234332532343325323433253234332532343325323433253234332532343325323433253234332532343325323433253234332532343325323433253234332532616435383538353835383538353835383538353835383538388',
  'a28b865356535653565356535653565356535653565356152560714341525143415251434152514341525143415251434152514341525143415251434152514341525143415251434152514341525143415251434152514341525143415251434152514341525143415251434171552525545554555455545554555455545554555455545554a54',
  '9z7c7c2539253925392539253925392539253925392534526237144432343244323432443234324432343244323432443234324432343244323432443234324432343244323432443234324432343244323432443234324432343244323432443234324432343244323432443507426155263826382638263826382638263826382638263829829',
  '9w7c7c7174717471747174717471747174717471747161570525616143415341434153414341534143415341434153414341534143415341434153414341534143415341434153414341534143415341434153414341534143415341434153414341534143415341434153417056251650808380838083808380838083808380838083808388388',
  '9t7c7c77534753475347534753475347534753475347062551624705342425233424252334242523342425233424252334242523342425233424252334242523342425233424252334242523342425233424252334242523342425233424252334242523342425233424252606517065161654465446544654465446544654465446544654a54a9',
  '9ojjj5e5e5e5e5e5e5e5e59a3c49a2c1c0c1c0c1c0c1c0c1c0c1c0c1c0c1c0c1c0c1c0c1c0c1c0c1c0c1c0c1c0c1c0c1c0c1c0c1c0c1c75d1b85e5e5e5e5e5e5e5e5e5e5j',
  '9hjjji1i1i1i1i1i1i1i1f39a3c49a2d0c0d0c0d0c0d0c0d0c0d0c0d0c0d0c0d0c0d0c0d0c0d0c0d0c0d0c0d0c0d0c0d0c0d0c0d0c0d66d0c76c1i1i1i1i1i1i1i1i1i1ij',
  '9djjjj7c7c7c7c7c7c7c78b1d57c1c67848584858485848584858485848584858485848584858485848584858485848584858485848b2c58b1d57c7c7c7c7c7c7c7c7c7jj',
  '9ajjjje5e5e5e5e5e5e5e0d66d0c76c1c2a3a2a3a2a3a2a3a2a3a2a3a2a3a2a3a2a3a2a3a2a3a2a3a2a3a2a3a2a3a2a3a2a3a2a3a2d48b2c58b1d5e5e5e5e5e5e5e5e5ejj',
  '95jjjjj4f4f4f4f4f4f4b84d2a94c3a93c1b1c1b1c1b1c1b1c1b1c1b1c1b1c1b1c1b1c1b1c1b1c1b1c1b1c1b1c1b1c1b1c1b1c1b1c75d1b85c2b84f4f4f4f4f4f4f4f4jjj',
  '91jjjjjjjjjjjedcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdjjjjjjjjjjjjj',
  '9bjjjjjjjjjjjcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcgjjjjjjjjjjj',
  '9ljjjj7c7c7c7c7c7c7c76c1c75d1b85758575857585758575857585758575857585758575857585758575857585758575857585785c2b84d2a97c7c7c7c7c7c7c7jjjj',
  '9ijjjjd6d6d6d6d6d6d6c1c75d1b85c2b2a2b2a2b2a2b2a2b2a2b2a2b2a2b2a2b2a2b2a2b2a2b2a2b2a2b2a2b2a2b2a2b2a2b2a2d1b85c2b84d2d6d6d6d6d6d6d6djjjj',
  '9qjjjg3g3g3g3g3g3g3g3c49a2d48b2b1b2b1b2b1b2b1b2b1b2b1b2b1b2b1b2b1b2b1b2b1b2b1b2b1b2b1b2b1b2b1b2b1b2b1b2b1b58b1d57c1f3g3g3g3g3g3g3g3gjjj',
].map(decodeTimetable);

function decodeTimetable(encoded: string): number[] {
  if (!encoded) return [];
  const values = [Number.parseInt(encoded.slice(0, 2), 36)];
  for (const delta of encoded.slice(2)) values.push(values.at(-1)! + Number.parseInt(delta, 36));
  return values;
}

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
  destination: string | null;
  scheduledArrival?: number | null;
  transfer?: { arrival: number; departure: number; destination: string };
  alternateMinute?: number;
};

const [cibubur, bekasi] = branches;
const cawang = 7;
export const transferMinutes = 3;
const services = [
  { stops: cibubur, trips: toHarjamukti, destination: 'Harjamukti' },
  { stops: bekasi, trips: toJatimulya, destination: 'Jatimulya' },
  { stops: [...cibubur].reverse(), trips: fromHarjamukti, destination: 'Dukuh Atas BSI' },
  { stops: [...bekasi].reverse(), trips: fromJatimulya, destination: 'Dukuh Atas BSI' },
];

function directDepartures(from: number, to: number | null, fromMinute: number): Departure[] {
  const rows: Departure[] = [];
  for (const { stops, trips, destination } of services) {
    const start = stops.indexOf(from);
    const end = to === null ? null : stops.indexOf(to);
    if (start < 0 || start === stops.length - 1 || (end !== null && end <= start)) continue;
    for (const trip of trips) {
      const minute = trip[start];
      if (minute === null || minute < fromMinute) continue;
      rows.push({
        minute,
        destination,
        scheduledArrival: end === null ? undefined : trip[end],
        alternateMinute: trips === toJatimulya && start === 0 && minute === 14 * 60 + 22
          ? 14 * 60 + 23 : undefined,
      });
    }
  }
  return rows.sort((a, b) => a.minute - b.minute);
}

function connectingDepartures(from: number, to: number, fromMinute: number, count: number) {
  const onward = directDepartures(cawang, to, fromMinute);
  const rows: Departure[] = [];
  for (const first of directDepartures(from, cawang, fromMinute)) {
    if (rows.length >= count) break;
    const arrival = first.scheduledArrival;
    if (arrival == null) continue;
    const next = onward.find(row => row.minute >= arrival + transferMinutes);
    if (!next?.destination) continue;
    rows.push({
      ...first,
      scheduledArrival: next.scheduledArrival,
      transfer: { arrival, departure: next.minute, destination: next.destination },
    });
  }
  return rows;
}

function weekendDepartures(station: number, target: number | null): Departure[] {
  if (station !== 0) return weekendTimetables[station].map(minute => ({ minute, destination: null }));
  const rows: Departure[] = [];
  if (target === null || cibubur.includes(target)) {
    for (const minute of weekendDukuhAtas.harjamukti) rows.push({ minute, destination: 'Harjamukti' });
  }
  if (target === null || bekasi.includes(target)) {
    for (const minute of weekendDukuhAtas.jatimulya) rows.push({ minute, destination: 'Jatimulya' });
  }
  return rows.sort((a, b) => a.minute - b.minute);
}

export function departuresFor(station: number, mode: ScheduleMode, fromMinute: number, target: number | null, count = 3) {
  const viaCawang = target !== null && !branches.some(line => line.includes(station) && line.includes(target));
  if (mode === 'holiday') {
    const departures = weekendDepartures(station, target).filter(row => row.minute >= fromMinute).slice(0, count);
    return { departures, viaCawang, allDirections: station !== 0 && station !== 13 && station !== 14 };
  }
  const departures = viaCawang
    ? connectingDepartures(station, target, fromMinute, count)
    : directDepartures(station, target, fromMinute).slice(0, count);
  return { departures, viaCawang, allDirections: false };
}

export function formatClock(absoluteMinute: number) {
  const minute = ((absoluteMinute % 1440) + 1440) % 1440;
  return `${String(Math.floor(minute / 60)).padStart(2, '0')}.${String(minute % 60).padStart(2, '0')}`;
}

export function scheduleLabel(mode: ScheduleMode) {
  return mode === 'holiday' ? 'Akhir pekan' : 'Hari kerja';
}

// Weekend estimates only. The departure boards do not include arrival times.
const segmentMinutes: Record<string, number> = {
  '0:1': 6,
  '1:2': 3,
  '2:3': 3,
  '3:4': 5,
  '4:5': 4,
  '5:6': 2,
  '6:7': 3,
  '7:8': 5,
  '7:17': 6,
  '8:9': 6,
  '9:10': 4,
  '10:11': 3,
  '11:12': 4,
  '12:13': 5,
  '14:16': 7,
  '15:16': 4,
  '15:17': 4,
};

export function empiricalTravelMinutes(route: number[]): number {
  return route.slice(1).reduce((total, station, index) => {
    const previous = route[index];
    const key = [previous, station].sort((a, b) => a - b).join(':');
    return total + (segmentMinutes[key] ?? 0);
  }, 0);
}
