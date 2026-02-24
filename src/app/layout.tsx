import type { Metadata } from "next";
import AppHeader from "@/components/AppHeader";
import "./globals.css";

export const metadata: Metadata = {
  title: "义诊平台",
  description: "面向线下义诊场景的身份登记、签到分诊、接诊与发药一体化系统。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="antialiased">
        <div className="min-h-screen bg-[var(--page-bg)] text-[var(--ink)]">
          <AppHeader />
          <main className="mx-auto w-full max-w-6xl px-4 pb-16 pt-6">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
