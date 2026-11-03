import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'TYPEQUEST — Gamified Typing Mastery',
  description: 'Master touch typing with a gamified progression curriculum, real-time feedback, and weekly leagues.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className="min-h-screen bg-[#0B0F19] text-slate-100 antialiased selection:bg-indigo-500 selection:text-white">
        {children}
      </body>
    </html>
  );
}
