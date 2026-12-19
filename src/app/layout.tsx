import type { Metadata, Viewport } from "next";
import AnalyticsProvider from "@/components/AnalyticsProvider";
import Header from "@/components/Header";
import "./globals.css";

export const metadata: Metadata = {
  title: "엑스피 (EXPI)",
  description: "나의 경험과 기업 요구 역량을 연결하는 서비스",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <head>
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
      </head>
      <body className="min-h-screen bg-surface">
        <AnalyticsProvider />
        <Header />
        <main className="mx-auto w-full max-w-3xl px-4 pb-24 pt-8 sm:px-6 sm:pt-12">
          {children}
        </main>
      </body>
    </html>
  );
}
