import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Great_Vibes, Inter } from "next/font/google";
import { MusicProvider } from "@/components/music/MusicProvider";
import { siteUrl } from "@/lib/config";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const greatVibes = Great_Vibes({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-great-vibes",
  display: "swap",
});

const description =
  "Step into a little Christmas world: a glowing tree, gentle snowfall and gifts full of love. Leave a gift, share your tree, and open the messages waiting beneath its branches.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: "A Little Christmas Magic",
    template: "%s · A Little Christmas Magic",
  },
  description,
  applicationName: "Christmas Gift Tree",
  openGraph: {
    type: "website",
    title: "A Little Christmas Magic",
    description,
    siteName: "Christmas Gift Tree",
  },
  twitter: { card: "summary_large_image", title: "A Little Christmas Magic", description },
};

export const viewport: Viewport = {
  themeColor: "#070e22",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${cormorant.variable} ${inter.variable} ${greatVibes.variable}`}>
      <body>
        <MusicProvider>{children}</MusicProvider>
      </body>
    </html>
  );
}
