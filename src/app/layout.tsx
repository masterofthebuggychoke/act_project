import type { Metadata } from "next";
import { Cormorant_Garamond, Nanum_Myeongjo, Nanum_Pen_Script, Noto_Sans_KR } from "next/font/google";
import "./globals.css";
import { isSupabaseConfigured } from "@/lib/env";
import { getSettings, DEFAULT_SETTINGS } from "@/lib/settings";
import { SetupNotice } from "@/components/SetupNotice";
import { TopBar } from "@/components/TopBar";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});
const myeongjo = Nanum_Myeongjo({ weight: ["400", "700"], variable: "--font-myeongjo", display: "swap", preload: false });
const notoSans = Noto_Sans_KR({ weight: ["300", "400", "500"], variable: "--font-noto-sans-kr", display: "swap", preload: false });
const pen = Nanum_Pen_Script({ weight: "400", variable: "--font-pen", display: "swap", preload: false });

// Every page depends on the visitor's session (owner vs. guest), so nothing is prerendered.
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const s = isSupabaseConfigured() ? await getSettings() : DEFAULT_SETTINGS;
  return {
    title: { default: s.site_title, template: `%s · ${s.site_title}` },
    description: s.tagline,
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const configured = isSupabaseConfigured();
  return (
    <html lang="ko" className={`${cormorant.variable} ${myeongjo.variable} ${notoSans.variable} ${pen.variable}`}>
      <body className="min-h-screen">
        {configured ? (
          <>
            <TopBar />
            {children}
          </>
        ) : (
          <SetupNotice />
        )}
      </body>
    </html>
  );
}
