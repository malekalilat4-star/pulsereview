import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'PulseReview',
  description: 'Smart review & private feedback for clinics and salons',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
