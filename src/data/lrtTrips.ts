// Weekday tables posted by LRT Jabodebek on 9 December 2026, weekends on 3 February 2026.
// One row here is one complete column in the source, in travel order (WIB).
// A dash means the source time is inconsistent and cannot be used.
export function readTrips(text: string) {
  return text.trim().split('\n').map(row => row.trim().split(/\s+/).map(time => {
    if (time === '-') return null;
    const [hour, minute] = time.split(':').map(Number);
    return hour * 60 + minute;
  }));
}
