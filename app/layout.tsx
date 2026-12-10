import type { Metadata } from 'next';
import { Inter, Mona_Sans } from 'next/font/google';
import { ClerkProvider } from '@clerk/nextjs';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
});

const monaSans = Mona_Sans({
  subsets: ['latin'],
  weight: ['500', '700'],
  variable: '--font-mona-sans',
});

export const metadata: Metadata = {
  title: 'VoxQualify — B2B Voice AI Inbound Lead Qualifier',
  description:
    'Multi-tenant B2B Voice AI Inbound Lead Qualifier & Appointment Booker.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider
      proxyUrl={
        process.env.NODE_ENV === 'production' ? '/api/clerk-proxy' : undefined
      }
      clerkJSUrl="https://cdn.jsdelivr.net/npm/@clerk/clerk-js@6/dist/clerk.browser.js"
    >
      <html
        lang="en"
        suppressHydrationWarning
        className={`${inter.variable} ${monaSans.variable}`}
      >
        <body className="min-h-screen bg-[#fafafa] text-[#1c1a17]">
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}
