import type { Metadata, Viewport } from 'next';
import './globals.css';
import { MobileKeyboardHelper } from '@/components/MobileKeyboardHelper';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  interactiveWidget: 'resizes-content',
};

export const metadata: Metadata = {
  title: 'EVM KDD - Project Showcase Voting',
  description: 'Floor-by-floor project voting kiosk and voter registration.',
  icons: {
    icon: '/logo.svg',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/assets/kdd-logo.png" type="image/png" />
        <link
          href="https://api.fontshare.com/v2/css?f[]=amulya@400,500,700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body suppressHydrationWarning className="min-h-dvh flex flex-col font-sans text-slate-900">
        <MobileKeyboardHelper />
        {children}
      </body>
    </html>
  );
}
