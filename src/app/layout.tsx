import type { Metadata } from "next";
import "./globals.css";
import { I18nextProvider } from '@/providers/I18nextProvider';

export const metadata: Metadata = {
  title: "Smart Soil Advisory",
  description: "Voice-first soil advisory app for farmers",
  viewport: {
    width: 'device-width',
    initialScale: 1,
    maximumScale: 5,
    userScalable: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <I18nextProvider>
          {children}
        </I18nextProvider>
      </body>
    </html>
  );
}
