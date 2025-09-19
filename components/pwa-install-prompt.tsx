"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Download, X } from "lucide-react"

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>
}

export function PWAInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [showPrompt, setShowPrompt] = useState(false)

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e as BeforeInstallPromptEvent)
      setShowPrompt(true)
    }

    window.addEventListener("beforeinstallprompt", handler)

    return () => {
      window.removeEventListener("beforeinstallprompt", handler)
    }
  }, [])

  const handleInstall = async () => {
    if (!deferredPrompt) return

    deferredPrompt.prompt()
    const { outcome } = await deferredPrompt.userChoice

    if (outcome === "accepted") {
      // Track installation
      fetch("/api/pwa-install", { method: "POST" })
    }

    setDeferredPrompt(null)
    setShowPrompt(false)
  }

  const handleDismiss = () => {
    setShowPrompt(false)
    setDeferredPrompt(null)
  }

  if (!showPrompt || !deferredPrompt) return null

  return (
    <Card className="fixed bottom-4 right-4 w-96 z-50 shadow-xl border-2 border-primary/20 bg-gradient-to-br from-background to-muted/30 backdrop-blur-sm">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 bg-primary rounded-lg flex items-center justify-center">
              <Download className="h-4 w-4 text-primary-foreground" />
            </div>
            <CardTitle className="text-base font-semibold">Instalar Aplicación</CardTitle>
          </div>
          <Button variant="ghost" size="sm" onClick={handleDismiss} className="h-6 w-6 p-0">
            <X className="h-3 w-3" />
          </Button>
        </div>
        <CardDescription className="text-sm leading-relaxed">
          Instala <strong>Sistema de Gestión</strong> en tu dispositivo para acceso rápido, mejor rendimiento y
          experiencia nativa.
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-0 space-y-3">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <div className="h-1.5 w-1.5 bg-green-500 rounded-full"></div>
            <span>Acceso offline</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="h-1.5 w-1.5 bg-blue-500 rounded-full"></div>
            <span>Notificaciones</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="h-1.5 w-1.5 bg-purple-500 rounded-full"></div>
            <span>Inicio rápido</span>
          </div>
        </div>
        <Button onClick={handleInstall} className="w-full font-medium" size="sm">
          <Download className="mr-2 h-4 w-4" />
          Instalar Ahora
        </Button>
      </CardContent>
    </Card>
  )
}
