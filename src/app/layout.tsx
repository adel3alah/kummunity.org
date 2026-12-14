import type { Metadata } from "next";
import "@fontsource/tajawal/arabic-400.css";
import "@fontsource/tajawal/arabic-500.css";
import "@fontsource/tajawal/arabic-700.css";
import "@fontsource/tajawal/arabic-800.css";
import "@fontsource/tajawal/latin-400.css";
import "@fontsource/tajawal/latin-700.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "منصة تحليل الاستدامة المالية OSI · Kummunity",
  description:
    "منصة عربية لتحليل الاستدامة المالية للمنظمات غير الربحية وفق نموذج OSI: مستندات المنظمة، ونماذج العمل، ومصدر كل رقم.",
  metadataBase: new URL(process.env.APP_URL || "https://kummunity.org"),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className="h-full antialiased">
      <body className="min-h-full bg-white text-ink">{children}</body>
    </html>
  );
}
