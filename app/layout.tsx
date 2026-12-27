import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { AppShell } from "@/components/layout/AppShell";
import { Toast } from "@/components/ui/Toast";
import { AuthProvider } from "@/components/providers/AuthProvider";
import { SolvingProvider } from "@/components/providers/SolvingProvider";
import { PwaRegister } from "@/components/PwaRegister";
import { siteUrl } from "@/lib/siteUrl";

/**
 * Literata (a book face) for headings and lesson text, Source Sans 3 for UI,
 * JetBrains Mono tabular for measurement and code.
 *
 * Self-hosted from app/fonts (the Google Fonts latin variable files, OFL
 * licensed, licenses alongside). next/font/google downloads them during
 * `next build`, so any odd Google response fails the whole deploy: on
 * 2026-11-02 a Vercel build died in the loader with "Cannot read properties
 * of null (reading '1')". Local files make the build offline-safe.
 */
const display = localFont({
  src: "./fonts/literata-latin.woff2",
  weight: "400 900",
  variable: "--font-display-face",
  display: "swap",
});

const sans = localFont({
  src: "./fonts/source-sans-latin.woff2",
  weight: "400 700",
  variable: "--font-sans-face",
  display: "swap",
  // Source Sans draws small; this brings it level with the mono beside it.
  declarations: [{ prop: "size-adjust", value: "106%" }],
});

const mono = localFont({
  src: "./fonts/jetbrains-mono-latin.woff2",
  weight: "100 800",
  variable: "--font-mono-loaded",
  display: "swap",
  fallback: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: "Mahayuddh: learn coding, DSA and SQL from zero, with your friends",
    template: "%s | Mahayuddh",
  },
  description:
    "Start with your first line of code in C++, Java or Python. Learn the patterns behind interview questions, then practise them with a squad.",
  openGraph: {
    type: "website",
    siteName: "Mahayuddh",
    title: "Mahayuddh: learn coding, DSA and SQL from zero, with your friends",
    description:
      "Start with your first line of code in C++, Java or Python. Learn the patterns behind interview questions, then practise them with a squad.",
    // The picture is app/opengraph-image.
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: "Mahayuddh: learn coding, DSA and SQL from zero, with your friends",
    description:
      "Start with your first line of code in C++, Java or Python. Learn the patterns behind interview questions, then practise them with a squad.",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Mahayuddh",
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "16x16 32x32 48x48" },
    ],
    // iOS ignores SVG touch icons.
    apple: "/apple-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#ECEAE4",
  // Asks Android browsers that darken every page to leave this one alone.
  colorScheme: "only light",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${mono.variable}`}>
      <body className="bg-canvas text-text-primary antialiased">
        <AuthProvider>
          <SolvingProvider>
            <AppShell>{children}</AppShell>
          </SolvingProvider>
        </AuthProvider>
        <Toast />
        <PwaRegister />
      </body>
    </html>
  );
}
