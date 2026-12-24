import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Newsreader } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { Orb } from "@/components/orb/orb";
import { HomeJsonLd } from "@/components/site/home-json-ld";
import { NAME, WEBSITE_URL } from "@/lib/constants";
import { pageMetadata, siteDescription, siteTitle } from "@/lib/seo";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#09090b" },
  ],
};

const home = pageMetadata({
  title: siteTitle,
  description: siteDescription,
  path: "/",
  ownImage: true,
});

export const metadata: Metadata = {
  ...home,
  metadataBase: new URL(WEBSITE_URL),
  title: { default: siteTitle, template: `%s | ${NAME}` },
  // "./" is the address of the page being shown. With "/" every page without its own
  // canonical would tell search engines that it is a copy of the home page.
  alternates: { canonical: "./" },
  openGraph: { ...home.openGraph, url: "./" },
  applicationName: NAME,
  authors: [{ name: NAME, url: WEBSITE_URL }],
  creator: NAME,
  icons: { icon: "/memoji-1.png" },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION,
    other: process.env.BING_SITE_VERIFICATION ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION } : undefined,
  },
};

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

/** For the few lines that are me talking. See DESIGN.md. */
const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  style: "italic",
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body
        className={`${geist.variable} ${geistMono.variable} ${newsreader.variable} bg-white font-sans tracking-tight text-zinc-800 antialiased dark:bg-zinc-950 dark:text-zinc-100`}
      >
        <HomeJsonLd />
        <ThemeProvider enableSystem attribute="class" storageKey="theme" defaultTheme="dark">
          <a
            href="#main"
            className="bg-primary sr-only z-[110] rounded-full px-6 py-3 text-white focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
          >
            Skip to content
          </a>
          <div className="flex min-h-screen w-full flex-col">
            <div className="relative flex-1">{children}</div>
          </div>
          <Orb />
        </ThemeProvider>
      </body>
    </html>
  );
}
