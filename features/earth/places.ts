// FILE PATH: features/earth/places.ts   (NEW)
//
// Asli Islamabad ke mashhoor muqamat (camera ke liye, darja degree me) aur film jaisa aagaz ka raasta.
// Yeh camera ki jaghen hain, kisi plot ka pakka pata nahi. Societies ki jagah geo.ts se aati hai.

export interface Shot {
  /** Jis cheez ko dekh rahe hain */
  lat: number;
  lon: number;
  /** Camera kis taraf se (0 = shimal se junoob ko dekhna nahi, balkay rukh: 0 shimal, 90 mashriq) */
  heading: number;
  /** Neeche ki taraf jhukaao (degree, 90 = seedha upar se) */
  pitch: number;
  /** Cheez se fasla (meter) */
  range: number;
  /** Screen par neeche likha naam (film ke subtitle jaisa) */
  caption?: string;
  sub?: string;
  /** Kitne second (yahan pohanchne ka safar) */
  dur: number;
  /** Pohanch kar halka sa ghoomna (degree per second) */
  spin?: number;
  hold?: number;
}

export const ISLAMABAD = { lat: 33.6938, lon: 73.0652 };

/** "Jao" buttons: Islamabad ki pehchan wali jaghen */
export const LANDMARKS: (Shot & { id: string; label: string })[] = [
  { id: "faisal", label: "Faisal Mosque", lat: 33.7297, lon: 73.0373, heading: 200, pitch: 22, range: 520, dur: 5, caption: "Faisal Mosque", sub: "E-8, Islamabad" },
  { id: "margalla", label: "Margalla Hills", lat: 33.7395, lon: 73.0565, heading: 170, pitch: 12, range: 1400, dur: 5, caption: "Margalla Hills", sub: "Daman-e-Koh viewpoint" },
  { id: "blue", label: "Blue Area", lat: 33.7182, lon: 73.0714, heading: 60, pitch: 26, range: 900, dur: 5, caption: "Blue Area", sub: "Jinnah Avenue" },
  { id: "monument", label: "Pakistan Monument", lat: 33.6931, lon: 73.0689, heading: 320, pitch: 24, range: 420, dur: 5, caption: "Pakistan Monument", sub: "Shakarparian" },
  { id: "centaurus", label: "Centaurus", lat: 33.7077, lon: 73.0503, heading: 150, pitch: 20, range: 480, dur: 5, caption: "The Centaurus", sub: "F-8, Jinnah Avenue" },
];

/** Page khulte hi: Margalla ke upar se shehar me utarna, phir Faisal Masjid, Jinnah Avenue, Monument */
export const INTRO: Shot[] = [
  { lat: 33.71, lon: 73.06, heading: 175, pitch: 32, range: 16000, dur: 0.01, caption: "Islamabad", sub: "Pakistan's capital, under the Margalla Hills" },
  { lat: 33.725, lon: 73.05, heading: 190, pitch: 24, range: 5200, dur: 7 },
  { lat: 33.7297, lon: 73.0373, heading: 215, pitch: 20, range: 650, dur: 7, spin: 6, hold: 4, caption: "Faisal Mosque", sub: "E-8, Islamabad" },
  { lat: 33.7182, lon: 73.0714, heading: 55, pitch: 24, range: 1100, dur: 7, spin: 4, hold: 3, caption: "Blue Area", sub: "Jinnah Avenue" },
  { lat: 33.6931, lon: 73.0689, heading: 330, pitch: 22, range: 520, dur: 6, spin: 6, hold: 3, caption: "Pakistan Monument", sub: "Shakarparian" },
  { lat: 33.66, lon: 72.98, heading: 40, pitch: 28, range: 9000, dur: 8, caption: "New societies", sub: "Along the motorway and the airport road" },
];

/** Tour khatam: shehar ke upar aahista chakkar */
export const IDLE: Shot = { lat: 33.705, lon: 73.055, heading: 0, pitch: 30, range: 7000, dur: 6, spin: 1.6 };