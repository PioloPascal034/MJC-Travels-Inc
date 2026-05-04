import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'
import Providers from './providers'

const geist = Geist({ 
  subsets: ['latin'],
  variable: '--font-geist-sans',
})
const geistMono = Geist_Mono({ 
  subsets: ['latin'],
  variable: '--font-geist-mono',
})

export const metadata: Metadata = {
  title: 'MJC Travels - Discover the Philippines',
  description: 'Book hotels, resorts, and unique accommodations across the beautiful islands of the Philippines. Find your perfect getaway with MJC Travels.',
  keywords: ['Philippines travel', 'hotel booking', 'resort booking', 'beach vacation', 'island hopping'],
  authors: [{ name: 'MJC Travels' }],
  openGraph: {
    title: 'MJC Travels - Discover the Philippines',
    description: 'Book your dream Philippine vacation with MJC Travels',
    type: 'website',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#e8f4fc' },
    { media: '(prefers-color-scheme: dark)', color: '#1a2332' },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${geist.variable} ${geistMono.variable} font-sans antialiased bg-background min-h-screen`}>
        <Providers>{children}</Providers>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
