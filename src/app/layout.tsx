import type { Metadata, Viewport } from "next";
import { Fraunces, Geist } from "next/font/google";
import { MusicProvider } from "@/components/music/MusicProvider";
import { siteUrl } from "@/lib/config";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["SOFT", "opsz"],
  variable: "--font-fraunces",
  display: "swap",
});

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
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
  themeColor: "#f3efe7",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${geist.variable}`}>
      <body>
        <MusicProvider>{children}</MusicProvider>
      </body>
    </html>
  );
}
