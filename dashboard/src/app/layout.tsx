import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'PDL Dashboard',
  description: "PDL Scholar's Academy — Admin Dashboard",
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon.ico',
    apple: '/favicon.ico',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-slate-950 min-h-screen">{children}</body>
    </html>
  );
}