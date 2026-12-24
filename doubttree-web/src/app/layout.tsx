import type { Metadata } from 'next';
// Use system fonts to avoid SSL issues with Google Fonts in corporate environments
// import { Inter } from 'next/font/google';
import './globals.css';
import { SyncInitializer } from '@/components/SyncInitializer';

// Fallback to system fonts
const systemFonts = 'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif';

export const metadata: Metadata = {
  title: 'DoubtTree AI - Student Learning Workspace',
  description: 'Transform your learning doubts into organized knowledge trees with AI-powered assistance',
  keywords: [
    'learning',
    'education',
    'AI tutor',
    'knowledge management',
    'study assistant',
    'doubt clearing',
  ],
  authors: [{ name: 'DoubtTree Team' }],
  creator: 'DoubtTree AI',
  publisher: 'DoubtTree AI',
  metadataBase: new URL('https://doubttree.ai'),
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://doubttree.ai',
    siteName: 'DoubtTree AI',
    title: 'DoubtTree AI - Student Learning Workspace',
    description: 'Transform your learning doubts into organized knowledge trees with AI-powered assistance',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'DoubtTree AI - Student Learning Workspace',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'DoubtTree AI - Student Learning Workspace',
    description: 'Transform your learning doubts into organized knowledge trees with AI-powered assistance',
    images: ['/og-image.jpg'],
    creator: '@doubttree_ai',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  manifest: '/manifest.json',
  icons: {
    icon: [
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
    ],
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  verification: {
    google: process.env.GOOGLE_VERIFICATION_ID,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className={`bg-gray-900 text-white antialiased`} style={{ fontFamily: systemFonts }}>
        <SyncInitializer />
        <div id="root" className="min-h-screen">
          {children}
        </div>
        <div id="modal-root" />
        <div id="toast-root" />
      </body>
    </html>
  );
}