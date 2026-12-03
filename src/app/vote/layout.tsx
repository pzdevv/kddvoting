import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Visitor Voting Kiosk - EVM KDD',
  description: 'Floor-by-floor project voting kiosk for visitors.',
};

export default function KioskLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen text-slate-900 flex flex-col justify-between overflow-x-hidden">
      {children}
    </div>
  );
}
