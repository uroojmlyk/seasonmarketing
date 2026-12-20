// FILE PATH: lib/constants/hero-media.ts   (REPLACE)
//
// Home hero: Season Heights ki sunset render (Blender me banayi, 2 towers, 22 aur 18 floors,
// bilkul wahi jo /projects explorer me hain). Render ke upar har floor ka hover area
// lib/constants/projects/season-heights-hero.ts me hai (render ke camera se nikala gaya, is liye bilkul fit).
//
// Files:
//   public/images/hero/sh-layer-sky.webp / sh-layer-ground.webp / sh-layer-towers.webp   desktop 3D layers
//   public/images/hero/season-heights-dusk.webp         desktop (2400x1350, poori ek tasveer)
//   public/images/hero/season-heights-dusk-mobile.webp  mobile (khari, 1080x1920)
//
// Developer ki official render aaye to: tasveer badlo aur season-heights-hero.ts ke polygons
// us render ke hisab se dobara banao (ya overlay band karne ke liye floors: [] kar do).

export const HERO_RENDER = {
  desktop: "/images/hero/season-heights-dusk.webp",
  mobile: "/images/hero/season-heights-dusk-mobile.webp",
  /**
   * Desktop 3D movement: wahi render 3 alag parton me (aasman, shehar, towers). Mouse ke sath har part
   * alag raftaar se hilta hai (qareeb wala zyada), is se asli gehrai / 3D feel aata hai.
   * public/images/hero/sh-layer-sky.webp, sh-layer-ground.webp, sh-layer-towers.webp
   */
  layers: {
    sky: "/images/hero/sh-layer-sky.webp",
    ground: "/images/hero/sh-layer-ground.webp",
    towers: "/images/hero/sh-layer-towers.webp",
  },
  /** Kis project ke floors hover hote hain (lib/constants/projects) */
  projectSlug: "season-heights-islamabad",
};

/** Home ke "3D towers" section ki chhoti loop video (sirf jab screen par aaye tab load hoti hai) */
export const EXPLORE_REEL = {
  video: "/videos/explore-towers.mp4",
  poster: "/images/hero/explore-towers.webp",
};