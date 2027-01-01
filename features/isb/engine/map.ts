// FILE PATH: features/isb/engine/map.ts   (REPLACE)
//
// 3D Islamabad ka naqsha. Jagahen asli shehar ke hisab se (Margalla shimal me, Blue Area beech me, airport maghrib
// me), lekin faasle chhote kiye hain taake poora shehar ek sath nazar aaye. Yani "naqsha paimane par nahi".
// Hisab: [x, y] kilometre jaisa; x = Blue Area ke sath (mashriq +), y = Margalla ki taraf (+). 1 = 100 unit.
//
// Kisi society ki jagah ya pata badalna ho to neeche PLACES me us ki line badal dein.

export type P2 = [number, number];
export const U = 100;

export interface Place {
  id: string;
  kind: "society" | "landmark" | "lahore" | "sector";
  name: string;
  /** Aam zuban me pata (society ke apne page ki maloomat se) */
  address: string;
  at: P2;
  /** Label kitni oonchai par */
  h: number;
  /** Camera kitna door */
  far?: number;
}

const soc = (slug: string, name: string, address: string, at: P2): Place => ({ id: slug, kind: "society", name, address, at, h: 22 });
const lhr = (slug: string, name: string, address: string, at: P2): Place => ({ id: slug, kind: "lahore", name, address, at, h: 20 });

const sec = (id: string, name: string, address: string, at: P2): Place => ({ id, kind: "sector", name, address, at, h: 16, far: 270 });

export const SEASON: P2 = [-4.0, -1.72];

export const PLACES: Place[] = [
  { id: "faisal-mosque", kind: "landmark", name: "Faisal Mosque", address: "End of Faisal Avenue, E-8", at: [-1.45, 2.72], h: 62, far: 210 },
  { id: "blue-area", kind: "landmark", name: "Blue Area", address: "Jinnah Avenue", at: [0.9, 0], h: 48, far: 230 },
  { id: "centaurus", kind: "landmark", name: "The Centaurus", address: "Jinnah Avenue, F-8", at: [-1.9, 0.16], h: 66, far: 190 },
  { id: "parliament", kind: "landmark", name: "Parliament House", address: "Constitution Avenue", at: [3.55, -0.1], h: 30, far: 190 },
  { id: "monument", kind: "landmark", name: "Pakistan Monument", address: "Shakarparian", at: [-0.7, -2.95], h: 34, far: 130 },
  { id: "daman-e-koh", kind: "landmark", name: "Daman-e-Koh", address: "Margalla Hills", at: [0.6, 4.15], h: 20, far: 200 },
  { id: "rawal-lake", kind: "landmark", name: "Rawal Lake", address: "Murree Road", at: [4.6, -4.7], h: 12, far: 330 },
  { id: "airport", kind: "landmark", name: "Islamabad Airport", address: "Srinagar Highway", at: [-18.6, -3.3], h: 26, far: 300 },
  { id: "rawalpindi", kind: "landmark", name: "Rawalpindi", address: "Saddar and Murree Road", at: [-5, -9.6], h: 40, far: 420 },

  soc("b-17-multi-gardens-islamabad", "B-17 Multi Gardens", "GT Road, beside the M-1 Motorway, Zone II", [-13.7, 4.7]),
  soc("faisal-margalla-city-islamabad", "Faisal Margalla City", "Main GT Road (N-5), next to B-17", [-16.0, 5.7]),
  soc("faisal-hills-islamabad", "Faisal Hills", "Main GT Road, near Taxila Bypass", [-18.4, 6.7]),
  soc("new-city-paradise-islamabad", "New City Paradise", "GT Road, Burhan Interchange, M-1 Motorway", [-21.4, 7.7]),
  soc("nova-city-islamabad", "NOVA City", "Near Hakla CPEC Interchange, Fateh Jang side", [-20.6, 1.3]),
  soc("faisal-town-phase-1-islamabad", "Faisal Town Phase 1", "Sector F-18, Rawalpindi-Kohat Road", [-12.9, 0.4]),
  soc("mumtaz-city-islamabad", "Mumtaz City", "Srinagar (Kashmir) Highway, next to Top City-1", [-16.6, -0.9]),
  soc("gandhara-city-islamabad", "Gandhara City", "Next to Mumtaz City, near the airport", [-18.6, -0.9]),
  soc("airport-green-garden-islamabad", "Airport Green Garden", "Srinagar (Kashmir) Highway, next to Top City-1", [-16.2, -4.5]),
  soc("faisal-town-phase-2-islamabad", "Faisal Town Phase 2", "M-2 Motorway, Thalian Interchange", [-13.2, -6.5]),
  soc("kingdom-valley-islamabad", "Kingdom Valley", "M-2 Motorway, near Chakri Interchange", [-17.0, -9.0]),
  soc("blue-world-city-islamabad", "Blue World City", "Chakri Road, next to the M-2 Motorway", [-13.2, -9.4]),
  soc("taj-residencia-islamabad", "TAJ Residencia", "Link Road I-14, beside I.J.P Road", [-11.4, -4.6]),
  soc("park-view-city-islamabad", "Park View City", "Malot Road, Zone IV", [8.8, -5.2]),
  soc("bahria-enclave-ii-islamabad", "Bahria Enclave II", "Angoori Road, Murree Expressway (E-75), Zone IV", [10.6, -1.9]),
  soc("rahman-enclave-islamabad", "Rahman Enclave", "Khanna-Lehtrar Road, Tarlai Kalan, Zone IV", [3.6, -9.6]),
  soc("al-hamra-avenue-islamabad", "Al-Hamra Avenue", "Lehtrar Road, Zone V", [8.2, -9.9]),
  soc("al-makkah-city-islamabad", "Al-Makkah City", "Japan Road, Zone V, near OPF Valley", [2.0, -12.9]),
  soc("dha-homes-islamabad", "DHA Homes", "DHA Valley, via Kallar Syedan Road", [6.6, -13.6]),

  { id: "lahore", kind: "landmark", name: "Lahore", address: "Down the M-2 Motorway (shown closer than it is)", at: [-13, -18.2], h: 52, far: 420 },
  lhr("ruda-ravi-city-lahore", "RUDA Ravi City", "Along the Ravi River, Ring Road interchange", [-15.6, -16.0]),
  lhr("lahore-smart-city-lahore", "Lahore Smart City", "Kala Shah Kaku Interchange, M-2 Motorway", [-10.6, -15.6]),
  lhr("etihad-town-lahore", "Etihad Town", "Main Raiwind Road, near Thokar Niaz Baig", [-17.2, -18.4]),
  lhr("union-town-lahore", "Union Town", "Edhi Road and Pine Avenue, next to Etihad Town", [-16.6, -20.6]),
  lhr("new-lahore-city-zaitoon-city-lahore", "New Lahore City", "Main Canal Bank Road, next to NFC Phase 2", [-14.2, -21.6]),
  lhr("central-park-housing-scheme-lahore", "Central Park", "Ferozepur Road, near Bahria Nasheman", [-11.4, -21.0]),
  lhr("citi-housing-all-projects-lahore", "Citi Housing", "GT Road and other cities of Punjab", [-9.0, -18.6]),

  // sectors (naye hamesha AAKHIR me likhein)
  sec("f-6", "Sector F-6", "Super Market", [2, 1.13]),
  sec("f-7", "Sector F-7", "Jinnah Super Market", [0, 1.13]),
  sec("f-8", "Sector F-8", "Ayub Market", [-2, 1.13]),
  sec("f-9", "F-9 Park", "Fatima Jinnah Park", [-4, 1.13]),
  sec("f-10", "Sector F-10", "F-10 Markaz", [-6, 1.13]),
  sec("f-11", "Sector F-11", "F-11 Markaz", [-8, 1.13]),
  sec("f-12", "Sector F-12", "West of F-11", [-10, 1.13]),
  sec("g-6", "Sector G-6", "Melody Market and Aabpara", [2, -1.13]),
  sec("g-7", "Sector G-7", "Sitara Market", [0, -1.13]),
  sec("g-8", "Sector G-8", "G-8 Markaz, near PIMS Hospital", [-2, -1.13]),
  sec("g-9", "Sector G-9", "Karachi Company", [-4, -1.13]),
  sec("g-10", "Sector G-10", "G-10 Markaz", [-6, -1.13]),
  sec("g-11", "Sector G-11", "G-11 Markaz", [-8, -1.13]),
  sec("g-12", "Sector G-12", "West of G-11", [-10, -1.13]),
  sec("e-7", "Sector E-7", "Below the Margalla Hills", [0, 2.72]),
  sec("e-11", "Sector E-11", "Near Margalla Road", [-8, 2.72]),
  sec("h-8", "Sector H-8", "Near Shifa International Hospital", [-2, -3.3]),
  sec("h-9", "Sector H-9", "Sunday Bazaar side", [-4, -3.3]),
  sec("i-8", "Sector I-8", "I-8 Markaz", [-2, -5.45]),
  sec("i-9", "Sector I-9", "Industrial area", [-4, -5.45]),
  sec("i-10", "Sector I-10", "I-10 Markaz", [-6, -5.45]),
];

export interface RoadLine {
  name: string;
  w: number;
  pts: P2[];
}
/** Bari sarkein aur motorways */
export const ROADS: RoadLine[] = [
  { name: "Srinagar Highway", w: 15, pts: [[4.4, -2.2], [0, -2.2], [-6, -2.2], [-11.2, -2.2], [-14.2, -2.5], [-17.2, -2.5]] },
  { name: "Margalla Road", w: 9, pts: [[3.2, 2.12], [-3, 2.12], [-9, 2.12], [-11.4, 2.3], [-13.3, 3.4]] },
  { name: "Constitution Avenue", w: 12, pts: [[3.12, 2.1], [3.12, 0], [3.12, -2.2]] },
  { name: "Faisal Avenue", w: 12, pts: [[-1, -2.2], [-1, 0], [-1, 1.6], [-1.32, 2.3]] },
  { name: "Islamabad Expressway", w: 14, pts: [[-1, -2.2], [0.3, -3.4], [0.7, -5.4], [1.4, -8], [3.6, -11.2], [4.6, -13.2], [6.2, -15.2]] },
  { name: "Murree Road", w: 12, pts: [[4.4, -2.2], [7, -2.9], [9, -3.3], [12.5, -3.4], [15, -2.2]] },
  { name: "Lehtrar Road", w: 8, pts: [[1.2, -7.4], [3.6, -8.2], [6, -8.6], [10, -8.7], [13, -9.6]] },
  { name: "Malot Road", w: 7, pts: [[7, -2.9], [7.3, -4.4], [7.4, -6.6]] },
  { name: "I.J.P Road", w: 12, pts: [[0.6, -6.6], [-4, -6.6], [-9, -6.6], [-10.2, -5.4], [-10.1, -2.2]] },
  { name: "Murree Road Pindi", w: 9, pts: [[0.6, -6.6], [-3, -8.4], [-5.4, -11.4]] },
  { name: "GT Road", w: 12, pts: [[-10.1, -2.2], [-11.6, 0.6], [-12.4, 3.5], [-16, 4.6], [-20, 6.2], [-24.5, 8.4]] },
  { name: "M-1 Motorway", w: 15, pts: [[-14.6, -2.5], [-14.8, 0.6], [-15.8, 3.4], [-19.6, 4.9], [-24.5, 6.6]] },
  { name: "M-2 Motorway", w: 15, pts: [[-14.6, -2.5], [-14.7, -5.4], [-15.1, -8.6], [-14.9, -11.6], [-13.4, -14.4], [-13, -16.4]] },
  { name: "Chakri Road", w: 8, pts: [[-15, -8], [-12, -7.9], [-8.6, -8.6]] },
  { name: "Airport Road", w: 12, pts: [[-17.2, -2.5], [-18.6, -2.55], [-20.6, -1.2], [-22.4, 1.2], [-22.4, 5.4]] },
  { name: "Japan Road", w: 7, pts: [[3.6, -11.2], [1.6, -11.8], [-0.6, -12.2]] },
  { name: "Lahore Ring Road", w: 13, pts: [[-13, -16.4], [-10.2, -17.0], [-10.3, -19.6], [-13, -20.2], [-15.7, -19.4], [-15.4, -17.2], [-13, -16.4]] },
];

/** Jheel (Rawal) ka kinara */
export const LAKE: P2[] = [[3.5, -3.9], [4.4, -3.6], [5.4, -3.9], [6.1, -4.7], [5.8, -5.7], [4.9, -6.2], [4.1, -5.8], [3.5, -5.1], [3.1, -4.4]];
/** Lahore ka Ravi darya */
export const RAVI: P2[] = [[-20, -14.6], [-17.4, -14.7], [-15.4, -14.5], [-14.4, -15.2], [-12.4, -14.4], [-8, -14.2]];

/** Margalla ka daaman: is se upar pahar */
export const footOf = (x: number) => 3.35 + Math.max(0, -9 - x) * 0.82 + Math.max(0, x - 5) * -0.12;

/** Sectors: 7 khane (F-6 se F-12), har khana 2 x 2 */
export const COLS = [2, 0, -2, -4, -6, -8, -10].map((x) => x + 0);