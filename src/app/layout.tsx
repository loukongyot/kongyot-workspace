import type { Metadata } from "next";
import { Inter, Noto_Sans_Thai } from "next/font/google";
import "./globals.css";
import Sidebar from "@/components/Sidebar";
import BottomNav from "@/components/BottomNav";
import { ThemeProvider } from "@/components/ThemeProvider";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const notoSansThai = Noto_Sans_Thai({
  variable: "--font-noto-thai",
  subsets: ["thai"],
});

export const metadata: Metadata = {
  title: "Kongyot Workspace — แพลตฟอร์มจัดการโปรเจกต์",
  description:
    "แพลตฟอร์มจัดการโปรเจกต์และทรัพยากรส่วนตัว สร้างโดย Kongyot Loungon",
  keywords: ["kongyot", "workspace", "project management", "education", "edtech"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="th"
      className={`${inter.variable} ${notoSansThai.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <ThemeProvider>
          <div className="flex min-h-screen">
            {/* Desktop sidebar */}
            <Sidebar />

            {/* Main content */}
            <main className="flex-1 min-h-screen pb-20 md:pb-0">
              {children}
            </main>

            {/* Mobile bottom nav */}
            <BottomNav />
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
