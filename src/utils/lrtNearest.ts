// Kemenhub KM 207 Tahun 2019, Diktum Pertama b. Station centres in
// lrtFares.stations order, converted from UTM 48S to WGS84 latitude/longitude.
const centres = [
  [-6.204877, 106.825613], // Dukuh Atas BSI
  [-6.209309, 106.830209], // Setiabudi
  [-6.221668, 106.832243], // Rasuna Said
  [-6.228797, 106.833186], // Kuningan
  [-6.242127, 106.838469], // Pancoran
  [-6.24349, 106.857054], // Cikoko
  [-6.243486, 106.864075], // Ciliwung
  [-6.245921, 106.871255], // Cawang
  [-6.245817, 106.887376], // Halim
  [-6.257716, 106.927857], // Jatibening Baru
  [-6.256595, 106.95183], // Cikunir 1
  [-6.254608, 106.963322], // Cikunir 2
  [-6.252945, 106.99014], // Bekasi Barat
  [-6.264184, 107.021665], // Jati Mulya
  [-6.373916, 106.895677], // Harjamukti
  [-6.309504, 106.884408], // Kampung Rambutan
  [-6.323699, 106.886678], // Ciracas
  [-6.292931, 106.880597], // Taman Mini
];

export function nearestStation(latitude: number, longitude: number) {
  const rad = Math.PI / 180;
  let index = -1;
  let closest = Infinity;
  centres.forEach(([lat, lon], i) => {
    const a = Math.sin((lat - latitude) * rad / 2) ** 2
      + Math.cos(latitude * rad) * Math.cos(lat * rad) * Math.sin((lon - longitude) * rad / 2) ** 2;
    // The haversine increases monotonically with great-circle distance.
    if (a < closest) {
      closest = a;
      index = i;
    }
  });
  return index;
}
