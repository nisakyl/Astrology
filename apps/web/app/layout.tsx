import type { Metadata } from "next";
import "./globals.css";
import { ProfileProvider } from "@/lib/profile";
import Nav from "@/components/Nav";

export const metadata: Metadata = {
  title: "Jyotish Companion",
  description: "Your personal Vedic astrology guide: daily guidance, important dates and reminders.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <ProfileProvider>
          <div className="stars fixed inset-0 -z-10 opacity-60" aria-hidden />
          <Nav />
          <main className="mx-auto w-full max-w-5xl flex-1 px-5 pb-16 pt-6">{children}</main>
        </ProfileProvider>
      </body>
    </html>
  );
}
