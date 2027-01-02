const SITE = "https://www.tanishsen.com";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Takes only the parts of Radix a page uses. Without it every page loads all of them.
  experimental: { optimizePackageImports: ["radix-ui"] },
  // Live play in Orrery uses these. They look for optional parts of their own at run time.
  serverExternalPackages: ["ws", "ioredis"],
  // The build cache takes a package for unchanged while its version is the same. Orrery is
  // pinned by commit, so without this the server could go on running an older game.
  webpack: (config) => {
    config.snapshot = { ...config.snapshot, managedPaths: [/^(.+?[\\/]node_modules[\\/](?!orrery[\\/]))/] };
    return config;
  },
  images: {
    // Album covers from the Spotify "now playing" card.
    remotePatterns: [{ protocol: "https", hostname: "i.scdn.co" }],
  },
  // The Orrery game is a plain page in public/orrery. See scripts/copy-orrery.mjs.
  rewrites: async () => [
    { source: "/orrery", destination: "/orrery/index.html" },
    { source: "/orrery/:page(privacy|support|delete)", destination: "/orrery/:page.html" },
  ],
  redirects: async () => [
    // backpac.tanishsen.com goes to the page about BackPAC. A project with its own web app
    // points its subdomain at that app instead, and never gets here. See docs/domains.md.
    // Not permanent, because browsers would remember it after a project moves to its own app.
    {
      source: "/:path*",
      has: [{ type: "host", value: `(?<project>(?!www\\.)[a-z0-9-]+)\\.tanishsen\\.com` }],
      destination: `${SITE}/work/:project`,
      permanent: false,
    },
    // The same site also answers on its Vercel address. One address is enough for search engines.
    {
      source: "/:path*",
      has: [{ type: "host", value: "tanish-sen-portfolio\\.vercel\\.app" }],
      destination: `${SITE}/:path*`,
      permanent: true,
    },
  ],
  headers: async () => [
    {
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "X-Frame-Options", value: "SAMEORIGIN" },
        // The voice agent needs the microphone on this site. Nothing needs the other two.
        { key: "Permissions-Policy", value: "camera=(), geolocation=(), microphone=(self)" },
      ],
    },
  ],
};

export default nextConfig;
