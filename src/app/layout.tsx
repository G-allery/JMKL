import type { Metadata, Viewport } from "next";
import {
  Amiri,
  Caveat,
  Cormorant_Garamond,
  DM_Sans,
  IBM_Plex_Sans_Arabic,
} from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-hand",
  display: "swap",
});

const amiri = Amiri({
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--font-arabic-serif",
  display: "swap",
});

const ibmPlexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-arabic-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "The Usual Eight — Christmas & New Year 2027",
  description:
    "Eight people. Countless memories. One more year together. A private digital time capsule celebrating Christmas and welcoming 2027.",
  openGraph: {
    title: "The Usual Eight — Christmas & New Year 2027",
    description:
      "Eight people. Countless memories. One more year together. A private digital time capsule celebrating Christmas and welcoming 2027.",
    type: "website",
    images: [
      {
        url: "/og-preview.png",
        width: 1041,
        height: 586,
        alt: "The Usual Eight — Christmas & New Year 2027",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "The Usual Eight — Christmas & New Year 2027",
    description:
      "Eight people. Countless memories. One more year together.",
    images: ["/og-preview.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#171717",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      dir="ltr"
      suppressHydrationWarning
      className={`${cormorant.variable} ${dmSans.variable} ${caveat.variable} ${amiri.variable} ${ibmPlexArabic.variable}`}
    >
      <body className="min-h-screen bg-[var(--palette-charcoal)] text-[var(--palette-cream)] antialiased overflow-x-hidden selection:bg-[var(--palette-gold)]/30 selection:text-[var(--palette-cream)]">
        {children}
      </body>
    </html>
  );
}
