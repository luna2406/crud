import type React from "react"
import type { Metadata, Viewport } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import { Analytics } from "@vercel/analytics/next"
import { Suspense } from "react"
import { Toaster } from "@/components/ui/sonner"
import { PWAInstallPrompt } from "@/components/pwa-install-prompt"
import { SubscriptionCheckerProvider } from "@/components/subscription-checker-provider"
import "./globals.css"

export const metadata: Metadata = {
  title: {
    default: "Sistema de Gestión de Clientes",
    template: "%s | Sistema de Gestión",
  },
  description: "Sistema profesional para gestión de clientes y documentos con funcionalidades avanzadas de CRM",
  keywords: ["CRM", "gestión de clientes", "documentos", "sistema empresarial", "clientes"],
  authors: [{ name: "Sistema de Gestión" }],
  creator: "Sistema de Gestión",
  publisher: "Sistema de Gestión",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "es_ES",
    url: "/",
    title: "Sistema de Gestión de Clientes",
    description: "Sistema profesional para gestión de clientes y documentos con funcionalidades avanzadas de CRM",
    siteName: "Sistema de Gestión",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Sistema de Gestión de Clientes",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Sistema de Gestión de Clientes",
    description: "Sistema profesional para gestión de clientes y documentos",
    images: ["/og-image.jpg"],
  },
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Sistema de Gestión",
  },
    generator: 'v0.app'
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es" className="dark">
      <head>
        <link rel="icon" href="/favicon.ico" sizes="32x32" />
        <link rel="icon" href="/icon.jpg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.jpg" />
        <link rel="mask-icon" href="/mask-icon.jpg" color="#000000" />
        <meta name="msapplication-TileColor" content="#000000" />
        <meta name="msapplication-config" content="/browserconfig.xml" />
      </head>
      <body className={`font-sans ${GeistSans.variable} ${GeistMono.variable}`}>
        <SubscriptionCheckerProvider>
          <Suspense fallback={null}>{children}</Suspense>
          <Toaster position="top-right" expand={true} richColors={true} closeButton={true} duration={4000} />
          <PWAInstallPrompt />
          <Analytics />
        </SubscriptionCheckerProvider>
      </body>
    </html>
  )
}
