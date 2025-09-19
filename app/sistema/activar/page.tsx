"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft, CreditCard } from "lucide-react"

export default function ActivarPage() {
  const [isLoading, setIsLoading] = useState(true)
  const [subscription, setSubscription] = useState<any>(null)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    checkAuthAndSubscription()
  }, [])

  const checkAuthAndSubscription = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) {
        router.push("/auth/login")
        return
      }

      // Verificar si ya tiene una suscripción activa
      const { data: subData } = await supabase
        .from("user_subscriptions")
        .select("*")
        .eq("user_id", user.id)
        .eq("is_active", true)
        .single()

      setSubscription(subData)
    } catch (error) {
      console.error("Error checking auth:", error)
      router.push("/auth/login")
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-md mx-auto">
        <div className="flex items-center mb-8">
          <Button variant="ghost" onClick={() => router.push("/sistema")}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Volver
          </Button>
        </div>

        <Card>
          <CardHeader className="text-center">
            <CardTitle className="flex items-center justify-center gap-2">
              <CreditCard className="h-5 w-5" />
              Activar tu Plan
            </CardTitle>
            <CardDescription>
              {subscription
                ? "Ya tienes un plan activo. Puedes renovar o cambiar tu plan."
                : "Activa un plan para acceder a todas las funciones"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {subscription ? (
              <div className="text-center space-y-4">
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <p className="text-green-800 font-medium">Plan Activo</p>
                  <p className="text-green-600 text-sm">
                    Expira el: {new Date(subscription.expires_at).toLocaleDateString()}
                  </p>
                </div>
                <Button onClick={() => router.push("/sistema/planes")} className="w-full">
                  Ver Planes Disponibles
                </Button>
              </div>
            ) : (
              <div className="text-center space-y-4">
                <div className="bg-muted p-4 rounded-lg">
                  <p className="text-sm text-muted-foreground">
                    Actualmente tienes acceso limitado (máximo 2 clientes). Activa un plan para acceso ilimitado.
                  </p>
                </div>
                <Button onClick={() => router.push("/sistema/planes")} className="w-full" size="lg">
                  <CreditCard className="h-4 w-4 mr-2" />
                  Activar tu Plan
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
