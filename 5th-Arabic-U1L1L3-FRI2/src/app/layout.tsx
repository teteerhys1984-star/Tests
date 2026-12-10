import type { Metadata } from "next";
import { Amiri, IBM_Plex_Sans_Arabic } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

const ibmPlexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ui-arabic",
  display: "swap",
});

const amiri = Amiri({
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  variable: "--font-literary-arabic",
  display: "swap",
});

export const metadata: Metadata = {
  title: "اختبار اللغة العربية التفاعلي – الصف الخامس الأساسي",
  description:
    "اختبار إلكتروني تفاعلي لمادة اللغة العربية للصف الخامس الأساسي يشمل الفهم القرائي وقواعد اللغة والإملاء.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="ar"
      dir="rtl"
      className={`${ibmPlexArabic.variable} ${amiri.variable}`}
    >
      <body className="min-h-screen bg-[#F8F7F2] text-[#28352F] font-sans antialiased selection:bg-[#F1E5CB] selection:text-[#28352F]">
        {children}
      </body>
    </html>
  );
}
