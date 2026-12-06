import type { Metadata } from "next";
import { Inter, Inter_Tight } from "next/font/google";
import "./globals.css";
import { ProfileProvider } from "@/lib/profile";
import Nav from "@/components/Nav";

const inter = Inter({ subsets: ["latin", "latin-ext"], variable: "--font-inter" });
const interTight = Inter_Tight({ subsets: ["latin", "latin-ext"], variable: "--font-inter-tight" });

export const metadata: Metadata = {
  title: "Jyotish Companion",
  description: "Your personal Vedic astrology guide: daily guidance, important dates and reminders.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`h-full antialiased ${inter.variable} ${interTight.variable}`}>
      <body className="flex min-h-full flex-col font-sans">
        <ProfileProvider>
          <Nav />
          <main className="mx-auto w-full max-w-6xl flex-1 px-5 pb-24 pt-8">{children}</main>
        </ProfileProvider>
      </body>
    </html>
  );
}
