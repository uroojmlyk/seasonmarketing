// FILE PATH: lib/constants/societies/covers.ts   (REPLACE)
// Har society ki tasveer. Ab sab asli photos hain (render / illustration nahi).
//
// Sirf B-17 ki photo society ki apni hai (Multi Gardens gate). Baqi ki apni photo abhi hamare paas
// nahi, is liye us sheher ki ya ek namoona ghar / plot ki photo hai, aur us par chhota sa sach
// likha hota hai: "Sample photo", "Islamabad city". Kharidar ko dhoka na ho.
//
// Official photo aaye to: usi naam se file badlo (public/images/societies/<slug>.webp 1600x720 aur
// <slug>-card.webp 640x480), phir neeche us society ka label hata kar OFFICIAL me slug daal do.

export interface SocietyCover {
  /** Bari tasveer (society page ka hero), 1600 x 720 */
  hero: string;
  /** Chhoti tasveer (list ke cards), 640 x 480 */
  card: string;
  /** true = isi society ki asli photo */
  photo: boolean;
  /** Tasveer kis cheez ki hai (chhota label) */
  label?: string;
}

/** In ki apni asli photo lagi hui hai */
const OFFICIAL: Record<string, string> = {
  "b-17-multi-gardens-islamabad": "Multi Gardens B-17 main road and gate",
};

const LABEL: Record<string, string> = {
  "airport-green-garden-islamabad": "Sample photo",
  "al-hamra-avenue-islamabad": "Sample photo",
  "al-makkah-city-islamabad": "Sample photo",
  "bahria-enclave-ii-islamabad": "Islamabad city",
  "blue-world-city-islamabad": "Sample photo",
  "central-park-housing-scheme-lahore": "Sample photo",
  "citi-housing-all-projects-lahore": "Sample photo",
  "dha-homes-islamabad": "Sample photo",
  "etihad-town-lahore": "Sample photo",
  "faisal-hills-islamabad": "Islamabad city",
  "faisal-margalla-city-islamabad": "Margalla Hills",
  "faisal-town-phase-1-islamabad": "Sample photo",
  "faisal-town-phase-2-islamabad": "Sample photo",
  "gandhara-city-islamabad": "Sample photo",
  "kingdom-valley-islamabad": "Sample photo",
  "lahore-smart-city-lahore": "Sample photo",
  "mumtaz-city-islamabad": "Sample photo",
  "new-city-paradise-islamabad": "Sample photo",
  "new-lahore-city-zaitoon-city-lahore": "Sample photo",
  "nova-city-islamabad": "Sample photo",
  "park-view-city-islamabad": "Sample photo",
  "rahman-enclave-islamabad": "Sample photo",
  "ruda-ravi-city-lahore": "Lahore city",
  "taj-residencia-islamabad": "The Centaurus, same group",
  "union-town-lahore": "Sample photo",
};

/** Society ki cover; na ho to null (UI bina tasveer ke saaf chalti hai) */
export function coverOf(slug: string): SocietyCover | null {
  const official = OFFICIAL[slug];
  const label = official ?? LABEL[slug];
  if (!label) return null;
  return { hero: `/images/societies/${slug}.webp`, card: `/images/societies/${slug}-card.webp`, photo: !!official, label };
}