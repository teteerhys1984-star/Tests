import "@fontsource-variable/cairo";
import "katex/dist/katex.min.css";
import "./globals.css";

export const metadata = { title: "اختبار الرياضيات | الصف الثامن" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
