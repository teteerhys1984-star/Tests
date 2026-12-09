import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "اختبار اللغة العربية – الصف الخامس الأساسي",
  description: "اختبار إلكتروني تفاعلي في اللغة العربية للصف الخامس الأساسي: فهم قرائي، قواعد اللغة، إملاء.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#F8F7F2",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
