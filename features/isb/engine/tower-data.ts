// FILE PATH: features/isb/engine/tower-data.ts   (NEW)
// Towers ka naap (3D code ke baghair, taake halki files bhi istemal kar saken)
export const TOWERS = { A: { dx: -21, floors: 22 }, B: { dx: 21, floors: 18 } } as const;
export type TowerId = keyof typeof TOWERS;