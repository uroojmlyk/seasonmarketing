// import type { NextConfig } from "next";

// /**
//  * Security headers: har response par lagte hain.
//  * (CSP abhi nahi lagayi kyun ke Leaflet map tiles aur inline styles tootne ka khatra hai,
//  * baad me report-only mode me test karke add karna behtar hai.)
//  */
// const securityHeaders = [
//   { key: "X-Content-Type-Options", value: "nosniff" },
//   { key: "X-Frame-Options", value: "SAMEORIGIN" },
//   { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
//   { key: "X-DNS-Prefetch-Control", value: "on" },
//   {
//     key: "Permissions-Policy",
//     value: "camera=(), microphone=(), geolocation=(self), payment=()",
//   },
//   // HTTPS par 2 saal ke liye (HTTP localhost par browser ignore karta hai)
//   {
//     key: "Strict-Transport-Security",
//     value: "max-age=63072000; includeSubDomains",
//   },
// ];

// const nextConfig: NextConfig = {
//   // "X-Powered-By: Next.js" header chhupao
//   poweredByHeader: false,

//   images: {
//     qualities: [75, 100],
//     // Cloudinary par upload hui listing images next/image se chal sakein
//     remotePatterns: [
//       { protocol: "https", hostname: "res.cloudinary.com" },
//     ],
//     formats: ["image/avif", "image/webp"],
//   },

//   experimental: {
//     serverActions: {
//       bodySizeLimit: "10mb",
//     },
//   },

//   async headers() {
//     return [
//       {
//         source: "/:path*",
//         headers: securityHeaders,
//       },
//       {
//         // Auth API responses kabhi cache na hon
//         source: "/api/auth/:path*",
//         headers: [{ key: "Cache-Control", value: "no-store" }],
//       },
//     ];
//   },
// };

// export default nextConfig;



// FILE PATH: next.config.ts   (project root, package.json ke saath)
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // next/image sirf in hosts ki remote images allow karta hai
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "res.cloudinary.com" }, // /api/upload ki images
      { protocol: "https", hostname: "placehold.co" },
    ],
    // Code me quality={100} use hota hai (Next 16 me allowed list chahiye)
    qualities: [75, 90, 100],
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "10mb",
    },
  },
};

export default nextConfig;