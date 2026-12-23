import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { GITHUB_URL, LINKEDIN_URL, WEBSITE_URL } from "@/lib/constants";
import "./globals.css";

const title = "Tanish Sen | Full Stack and AI Engineer";
const description =
  "Full stack and AI engineer building agents and the products around them. Currently at Rezolve Ai, working with LangGraph, React, Next.js and FastAPI.";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#09090b" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(WEBSITE_URL),
  title,
  description,
  alternates: { canonical: "/" },
  icons: { icon: "/memoji-1.png" },
  openGraph: { type: "website", url: "/", siteName: "Tanish Sen", title, description },
  twitter: { card: "summary_large_image", title, description },
};

const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Tanish Sen",
  url: WEBSITE_URL,
  image: `${WEBSITE_URL}/photo.jpeg`,
  jobTitle: "Full Stack and AI Engineer",
  worksFor: { "@type": "Organization", name: "Rezolve Ai" },
  alumniOf: { "@type": "CollegeOrUniversity", name: "Techno India University" },
  sameAs: [GITHUB_URL, LINKEDIN_URL],
};

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geist.variable} ${geistMono.variable} bg-white tracking-tight antialiased dark:bg-zinc-950`}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }}
        />
        <ThemeProvider enableSystem attribute="class" storageKey="theme" defaultTheme="dark">
          <div className="flex min-h-screen w-full flex-col font-[family-name:var(--font-geist)]">
            <div className="relative flex-1">{children}</div>
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
