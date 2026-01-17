import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Video Preview Practice",
    template: "%s • Video Preview Practice",
  },
  description:
    "Practice project: Upload a video, generate sprite sheet + storyboard VTT, and preview frames while scrubbing like YouTube.",
  applicationName: "Video Preview Practice",
  keywords: [
    "Next.js",
    "Tailwind",
    "FFmpeg",
    "Sprite Sheet",
    "VTT",
    "Video Player",
    "Timeline Preview",
  ],
  authors: [{ name: "Bhavik Joshi" }],
  creator: "Bhavik Joshi",
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  openGraph: {
    title: "Video Preview Practice",
    description:
      "Upload video → generate sprite sheet + storyboard VTT → hover timeline to preview frames like YouTube.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Video Preview Practice",
    description:
      "Upload video → generate sprite sheet + storyboard VTT → hover timeline to preview frames like YouTube.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#000000",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={[
          geistSans.variable,
          geistMono.variable,
          "min-h-screen bg-black text-white antialiased",
          "selection:bg-white/20 selection:text-white",
        ].join(" ")}
      >
        <div className="min-h-screen flex flex-col">
          <header className="sticky top-0 z-50 border-b border-white/10 bg-black/60 backdrop-blur">
            <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
              <Link
                href="/"
                className="flex items-center gap-2 font-semibold tracking-tight"
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-white text-black">
                  <span
                    className="ml-[2px] block h-0 w-0"
                    style={{
                      borderTop: "6px solid transparent",
                      borderBottom: "6px solid transparent",
                      borderLeft: "10px solid black",
                    }}
                  />
                </span>
                <span className="text-white">Video Preview Practice</span>
              </Link>


              <nav className="flex items-center gap-6 text-sm text-white/70">
                <Link href="/" className="hover:text-white transition">
                  Home
                </Link>
                <Link href="/tutorial" className="hover:text-white transition">
                  Tutorial
                </Link>
              </nav>
            </div>
          </header>

          <main className="flex-1">{children}</main>

          <footer className="border-t border-white/10 bg-black">
            <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-8 text-xs text-white/50">
              <div>Built with Next.js • Tailwind • FFmpeg • WebVTT</div>
              <div className="hidden sm:block">Sprite Sheet Timeline Preview</div>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
