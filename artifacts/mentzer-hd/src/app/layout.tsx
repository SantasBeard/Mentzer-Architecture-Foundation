import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { auth } from "@/lib/auth";
import { Providers } from "@/components/providers";
import "@/app/globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--app-font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Mentzer HD Tracker",
    template: "%s | Mentzer HD Tracker",
  },
  description:
    "The professional strength training tracker built on Heavy Duty principles. Track, analyze, and dominate your workouts.",
  keywords: [
    "strength training",
    "workout tracker",
    "heavy duty",
    "Mike Mentzer",
    "HIT training",
  ],
  authors: [{ name: "Mentzer HD" }],
  openGraph: {
    title: "Mentzer HD Tracker",
    description: "Professional strength training tracker — Heavy Duty method.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0f" },
  ],
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.variable}>
        <Providers session={session}>{children}</Providers>
      </body>
    </html>
  );
}
