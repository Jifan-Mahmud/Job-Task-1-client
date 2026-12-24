import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "@/components/providers/AuthProvider";
import { MotionProvider } from "@/components/providers/MotionProvider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "Fieldbook — Turf and court slot booking",
  description:
    "Browse sports turfs, reserve exact hourly slots without double booking, pay online with Stripe, and manage approvals by role.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[var(--fb-bg)] font-sans text-[var(--fb-ink)]">
        <MotionProvider>
          <AuthProvider>
            {children}
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 3200,
                style: {
                  background: "#171918",
                  color: "#f7f6f2",
                  borderRadius: "10px",
                  fontSize: "13px",
                  padding: "10px 14px",
                  border: "1px solid rgba(255,255,255,0.08)",
                },
              }}
            />
          </AuthProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
