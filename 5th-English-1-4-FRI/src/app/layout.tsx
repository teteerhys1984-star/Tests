import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/nunito";
import "./globals.css";
import ContactStrip from "@/components/ContactStrip";

export const metadata: Metadata = {
  title: "English Exam – Grade 5",
  description: "An interactive English examination for Grade 5 students.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" dir="ltr">
      <body>
        <div className="app-shell">
          <div className="app-main">{children}</div>
          <ContactStrip />
        </div>
      </body>
    </html>
  );
}
