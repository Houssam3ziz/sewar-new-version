import type { Metadata } from "next";
import { Cairo, Inter } from "next/font/google";
import "./globals.css";
import NavBar from "@/components/layout/NavBar";
import Footer from "@/components/layout/Footer";
import { cn } from "@/lib/utils";
import MainProvider from "@/providers/MainProvider";
import { getStoreOrNull } from "@/services/store";
import { getStorefrontPages } from "@/services/storefront";
import type { CSSProperties } from "react";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

const CairoFont = Cairo({
  variable: "--font-cairo",
  subsets: ["arabic", "latin"],
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const store = await getStoreOrNull();

  return {
    title: store?.seo?.title || store?.name || "سوار",
    description:
      store?.seo?.description || store?.description || undefined,
    icons: store?.favicon || "/logo.svg",
  };
}

function isHexColor(value: string | undefined): value is string {
  return typeof value === "string" && /^#[\da-f]{6}$/i.test(value);
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const [store, pages] = await Promise.all([
    getStoreOrNull(),
    getStorefrontPages(),
  ]);
  const palette = store?.theme?.palette;
  const themeStyles: CSSProperties & Record<`--${string}`, string> = {};

  if (isHexColor(palette?.accent)) {
    themeStyles["--color-primary"] = palette.accent;
  }
  if (isHexColor(palette?.primary)) {
    themeStyles["--color-bDeep"] = palette.primary;
  }
  if (isHexColor(palette?.background)) {
    themeStyles["--color-bg"] = palette.background;
  }
  if (isHexColor(palette?.text)) {
    themeStyles["--color-textprimary"] = palette.text;
  }
  if (isHexColor(palette?.secondary)) {
    themeStyles["--color-secondary"] = palette.secondary;
  }
  if (isHexColor(palette?.success)) {
    themeStyles["--color-success"] = palette.success;
  }

  return (
    <html
      lang="ar"
      dir="rtl"
      className={cn(
        "h-full",
        "antialiased",
        CairoFont.variable,
        "font-sans",
        inter.variable,
      )}
      style={themeStyles}>
      <body className="min-h-full flex flex-col">
        <MainProvider>
          <NavBar store={store} />
          {children}
          <Footer store={store} pages={pages} />
        </MainProvider>
      </body>
    </html>
  );
}
