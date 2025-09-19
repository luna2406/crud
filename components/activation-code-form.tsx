"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Label } from "@/components/ui/label"
import { Loader2, Key, CheckCircle, AlertTriangle } from "lucide-react"

interface ActivationResult {
  success: boolean
  message: string
  plan_type?: string
  duration_days?: number
  valid_until?: string
}

export function ActivationCodeForm({ onSuccess }: { onSuccess?: () => void }) {
  const [code, setCode] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState<ActivationResult | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!code.trim()) {
      setResult({ success: false, message: "Por favor ingresa un código" })
      return
    }

    setIsLoading(true)
    setResult(null)

    try {
      const response = await fetch("/api/activate-code", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ code: code.trim().toUpperCase() }),
      })

      const data = await response.json()
      setResult(data)

      if (data.success) {
        setCode("")
        onSuccess?.()
      }
    } catch (error) {
      console.error("Error activating code:", error)
      setResult({ success: false, message: "Error de conexión. Intenta nuevamente." })
    } finally {
      setIsLoading(false)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("es-ES", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center">
        <CardTitle className="flex items-center justify-center gap-2">
          <Key className="h-5 w-5" />
          Activar Plan Premium
        </CardTitle>
        <CardDescription>Ingresa tu código de activación para desbloquear clientes ilimitados</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="activation-code">Código de Activación</Label>
            <Input
              id="activation-code"
              type="text"
              placeholder="Ej: DEMO7DIAS"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              disabled={isLoading}
              className="text-center font-mono tracking-wider"
            />
          </div>

          <Button type="submit" className="w-full" disabled={isLoading || !code.trim()}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Activando...
              </>
            ) : (
              <>
                <Key className="mr-2 h-4 w-4" />
                Activar Código
              </>
            )}
          </Button>
        </form>

        {result && (
          <Alert className={result.success ? "border-green-200 bg-green-50" : "border-red-200 bg-red-50"}>
            {result.success ? (
              <CheckCircle className="h-4 w-4 text-green-600" />
            ) : (
              <AlertTriangle className="h-4 w-4 text-red-600" />
            )}
            <AlertDescription className={result.success ? "text-green-800" : "text-red-800"}>
              {result.message}
              {result.success && result.valid_until && (
                <div className="mt-2 text-sm">
                  <strong>Plan:</strong> {result.plan_type} ({result.duration_days} días)
                  <br />
                  <strong>Válido hasta:</strong> {formatDate(result.valid_until)}
                </div>
              )}
            </AlertDescription>
          </Alert>
        )}

        <div className="text-center text-sm text-muted-foreground">
          <p>¿No tienes un código?</p>
          <p>Realiza tu pago por Yape/Plin/transferencia y recibirás tu código de activación.</p>
        </div>
      </CardContent>
    </Card>
  )
}
