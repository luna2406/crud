"use client"

import { useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft, MessageCircle, Copy, CheckCircle } from "lucide-react"
import Image from "next/image"
import { ActivationCodeForm } from "@/components/activation-code-form"

const planesInfo = {
  semanal: { nombre: "Plan Semanal", precio: 15, duracion: "7 días" },
  quincenal: { nombre: "Plan Quincenal", precio: 30, duracion: "15 días" },
  mensual: { nombre: "Plan Mensual", precio: 65, duracion: "30 días" },
}

export default function PagoPage() {
  const [isLoading, setIsLoading] = useState(true)
  const [showActivationForm, setShowActivationForm] = useState(false)
  const [copied, setCopied] = useState(false)
  const router = useRouter()
  const searchParams = useSearchParams()
  const planId = searchParams.get("plan") as keyof typeof planesInfo
  const supabase = createClient()

  const planInfo = planId ? planesInfo[planId] : null

  useEffect(() => {
    checkAuth()
  }, [])

  const checkAuth = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) {
        router.push("/auth/login")
        return
      }
      if (!planInfo) {
        router.push("/sistema/planes")
        return
      }
    } catch (error) {
      console.error("Error checking auth:", error)
      router.push("/auth/login")
    } finally {
      setIsLoading(false)
    }
  }

  const handleWhatsAppRedirect = () => {
    const message = `Hola! Quiero activar el ${planInfo?.nombre} por S/ ${planInfo?.precio}. Adjunto mi comprobante de pago.`
    const whatsappUrl = `https://wa.me/51934498803?text=${encodeURIComponent(message)}`
    window.open(whatsappUrl, "_blank")

    // Mostrar formulario de activación después de un breve delay
    setTimeout(() => {
      setShowActivationForm(true)
    }, 2000)
  }

  const copyNumber = async () => {
    try {
      await navigator.clipboard.writeText("934498803")
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error("Error copying to clipboard:", err)
    }
  }

  const handleActivationSuccess = () => {
    setTimeout(() => {
      router.push("/sistema")
    }, 2000)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!planInfo) {
    return null
  }

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center mb-8">
          <Button variant="ghost" onClick={() => router.push("/sistema/planes")}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Volver a Planes
          </Button>
        </div>

        {!showActivationForm ? (
          <div className="space-y-6">
            <div className="text-center">
              <h1 className="text-2xl font-bold mb-2">Realizar Pago</h1>
              <p className="text-muted-foreground">
                {planInfo.nombre} - S/ {planInfo.precio}
              </p>
            </div>

            <Card>
              <CardHeader className="text-center">
                <CardTitle>Paga con Yape</CardTitle>
                <CardDescription>Escanea el código QR o envía el pago al número mostrado</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex justify-center">
                  <div className="relative">
                    <Image
                      src="/images/yape-qr.jpg"
                      alt="Código QR Yape"
                      width={300}
                      height={400}
                      className="rounded-lg shadow-lg"
                    />
                  </div>
                </div>

                <div className="text-center space-y-2">
                  <p className="font-medium">Número de Yape:</p>
                  <div className="flex items-center justify-center gap-2">
                    <span className="text-lg font-mono bg-muted px-3 py-1 rounded">934498803</span>
                    <Button variant="outline" size="sm" onClick={copyNumber} className="h-8 bg-transparent">
                      {copied ? <CheckCircle className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
                    </Button>
                  </div>
                  <p className="text-sm text-muted-foreground">Cesar Alexander Saez Lara</p>
                </div>

                <div className="bg-muted p-4 rounded-lg">
                  <h3 className="font-medium mb-2">Pasos a seguir:</h3>
                  <ol className="text-sm space-y-1 list-decimal list-inside">
                    <li>Realiza el pago por S/ {planInfo.precio} usando Yape</li>
                    <li>Toma captura del comprobante de pago</li>
                    <li>Envía el comprobante usando el botón de abajo</li>
                    <li>Recibirás tu código de activación por WhatsApp</li>
                    <li>Ingresa el código en el formulario que aparecerá</li>
                  </ol>
                </div>

                <Button onClick={handleWhatsAppRedirect} className="w-full" size="lg">
                  <MessageCircle className="h-4 w-4 mr-2" />
                  Enviar Comprobante de Pago
                </Button>
              </CardContent>
            </Card>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="text-center">
              <h1 className="text-2xl font-bold mb-2">Activar Plan</h1>
              <p className="text-muted-foreground">Ingresa el código de activación que recibiste por WhatsApp</p>
            </div>

            <ActivationCodeForm onSuccess={handleActivationSuccess} />
          </div>
        )}
      </div>
    </div>
  )
}
