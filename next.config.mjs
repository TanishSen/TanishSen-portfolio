/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    // Album covers from the Spotify "now playing" card.
    remotePatterns: [{ protocol: "https", hostname: "i.scdn.co" }],
  },
  // The Orrery game is a plain page in public/orrery. See scripts/copy-orrery.mjs.
  rewrites: async () => [{ source: "/orrery", destination: "/orrery/index.html" }],
};

export default nextConfig;
