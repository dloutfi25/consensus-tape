import type { Metadata, Viewport } from "next";
import "./globals.css";
import { RegisterSW } from "./RegisterSW";

export const metadata: Metadata = {
  title: "ConsensusTape - unbiased financial & breaking news",
  description: "Unbiased, consensus-based financial and breaking news from many reputable outlets.",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icon-192.png", apple: "/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: "ConsensusTape", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  themeColor: "#0b1220",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <RegisterSW />
      </body>
    </html>
  );
}
