// FILE PATH: features/properties/lib/publicListings.ts   (NEW)
// Asli (approved) listings mangwane ki ek hi jagah: home, search aur map teeno yahi use karte hain.
// Pehle har page aur har filter par alag API call jati thi. Ab ek hi jawab 60 second tak sab me baanta jata hai.

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Listing = any;

const KEEP_MS = 60_000;
const store = new Map<string, { at: number; data: Promise<Listing[]> }>();

/** Server sirf ye 4 filter samajhta hai. Qeemat, beds, size browser me hi chhante jate hain. */
export type PublicFilter = { city?: string; category?: string; type?: string; purpose?: string };

export function fetchPublicListings(filter: PublicFilter = {}): Promise<Listing[]> {
  const params = new URLSearchParams({ scope: "public", limit: "100" });
  (["city", "category", "type", "purpose"] as const).forEach((k) => {
    if (filter[k]) params.set(k, filter[k] as string);
  });
  const key = params.toString();
  const hit = store.get(key);
  if (hit && Date.now() - hit.at < KEEP_MS) return hit.data;

  const data = fetch(`/api/properties?${key}`)
    .then((r) => r.json())
    .then((j) => {
      if (!j?.success) throw new Error("listings");
      return (j.data?.properties ?? []) as Listing[];
    });
  store.set(key, { at: Date.now(), data });
  // Fail ho to agli dafa dobara koshish
  data.catch(() => store.delete(key));
  return data;
}