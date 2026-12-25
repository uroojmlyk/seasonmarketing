// FILE PATH: lib/constants/societies/geo-pins.ts   (NEW)
//
// Har society ka pakka pin (3D Islamabad me camera isi jagah urta hai). Abhi khali: tab tak Google
// society ke naam se jagah dhoondta hai (geo.ts). Pakka pin lagane ka tareeqa:
//   Google Maps kholo, society ke main gate par right click, upar wale numbers (jaise 33.5123, 72.8456)
//   copy karo, aur yahan likho:
//   "nova-city-islamabad": { lat: 33.5123, lng: 72.8456, note: "Main gate, GT Road" },
// Slug wahi jo website ke society page ke link me hai (/societies/<slug>).

export const SOCIETY_PINS: Record<string, { lat: number; lng: number; note?: string }> = {};