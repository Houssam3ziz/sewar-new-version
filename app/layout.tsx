import type { Metadata } from "next";
import { Cairo } from "next/font/google";
import "./globals.css";
import NavBar from "@/components/layout/NavBar";

const CairoFont = Cairo({
  variable: "--font-cairo",
  subsets: ["arabic", "latin"],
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
      className={`${CairoFont.variable} h-full antialiased`}>
      <body className="min-h-full h-[200vh] flex flex-col">
        <NavBar />
        {children}
      </body>
    </html>
  );
}
