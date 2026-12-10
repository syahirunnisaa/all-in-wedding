import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { LocaleProvider } from "@/components/LocaleProvider";
import { Toaster } from "@/components/Toaster";
import { getT } from "@/lib/locale";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import "./globals.css";

const playfair = Playfair_Display({ variable: "--font-playfair", subsets: ["latin"], style: ["normal", "italic"] });
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "All-in Wedding · Malaysia's one-stop wedding platform", template: "%s · All-in Wedding" },
  description:
    "Find wedding venues, catering, bridal boutiques, photographers, makeup artists and more across Malaysia. Compare packages in RM and plan everything in one place.",
  openGraph: { type: "website", siteName: "All-in Wedding", locale: "en_MY", alternateLocale: ["ms_MY"] },
};

export const viewport: Viewport = { themeColor: "#FBF8F3" };

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const { locale, t } = await getT();
  return (
    <html lang={locale === "ms" ? "ms" : "en"} className={`${playfair.variable} ${inter.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-ivory">
          Skip to content
        </a>
        <LocaleProvider locale={locale}>
          {!isSupabaseConfigured && (
            <div className="bg-champagne-soft py-2 text-center text-xs text-gold">{t("demo.banner")}</div>
          )}
          <Header />
          <main id="main" className="flex-1">
            {children}
          </main>
          <Footer />
          <Toaster />
        </LocaleProvider>
      </body>
    </html>
  );
}
