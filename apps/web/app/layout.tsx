// @feature Platform Infrastructure (platform-infrastructure)
import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Rediculous Athens',
  description: 'Everyday infrastructure absurdities of central Athens, on a photo wall and a map.',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="el">
      <body>{children}</body>
    </html>
  );
}
