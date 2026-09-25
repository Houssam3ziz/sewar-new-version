import type { Metadata } from "next";
import { Cairo, Inter } from "next/font/google";
import "./globals.css";
import NavBar from "@/components/layout/NavBar";
import Footer from "@/components/layout/Footer";
import { cn } from "@/lib/utils";
import MainProvider from "@/providers/MainProvider";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

const CairoFont = Cairo({
  variable: "--font-cairo",
  subsets: ["arabic", "latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "سوار",
  description: "sewar fine jewelry",
  icons: "/logo.svg",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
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
      )}>
      <body className="min-h-full flex flex-col">
        <MainProvider>
          <NavBar />
          {children}
          <Footer />
        </MainProvider>
      </body>
    </html>
  );
}
