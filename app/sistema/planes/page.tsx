"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft, Check } from "lucide-react"

const planes = [
  {
    id: "semanal",
    nombre: "Plan Semanal",
    precio: 15,
    duracion: "7 días",
    descripcion: "Perfecto para probar el sistema",
  },
  {
    id: "quincenal",
    nombre: "Plan Quincenal",
    precio: 30,
    duracion: "15 días",
    descripcion: "Ideal para uso regular",
    popular: true,
  },
  {
    id: "mensual",
    nombre: "Plan Mensual",
    precio: 65,
    duracion: "30 días",
    descripcion: "La mejor opción para uso continuo",
  },
]

export default function PlanesPage() {
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()
  const supabase = createClient()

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
    } catch (error) {
      console.error("Error checking auth:", error)
      router.push("/auth/login")
    } finally {
      setIsLoading(false)
    }
  }

  const handleSelectPlan = (planId: string) => {
    router.push(`/sistema/pago?plan=${planId}`)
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
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center mb-8">
          <Button variant="ghost" onClick={() => router.push("/sistema")}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Volver
          </Button>
        </div>

        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Elige tu Plan</h1>
          <p className="text-muted-foreground">Selecciona el plan que mejor se adapte a tus necesidades</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {planes.map((plan) => (
            <Card key={plan.id} className={`relative ${plan.popular ? "border-primary shadow-lg" : ""}`}>
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <span className="bg-primary text-primary-foreground px-3 py-1 rounded-full text-sm font-medium">
                    Más Popular
                  </span>
                </div>
              )}

              <CardHeader className="text-center">
                <CardTitle className="text-xl">{plan.nombre}</CardTitle>
                <CardDescription>{plan.descripcion}</CardDescription>
                <div className="mt-4">
                  <span className="text-3xl font-bold">S/ {plan.precio}</span>
                  <span className="text-muted-foreground ml-1">/ {plan.duracion}</span>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center">
                    <Check className="h-4 w-4 text-green-500 mr-2" />
                    <span className="text-sm">Clientes ilimitados</span>
                  </div>
                  <div className="flex items-center">
                    <Check className="h-4 w-4 text-green-500 mr-2" />
                    <span className="text-sm">Todas las funciones</span>
                  </div>
                  <div className="flex items-center">
                    <Check className="h-4 w-4 text-green-500 mr-2" />
                    <span className="text-sm">Soporte técnico</span>
                  </div>
                </div>

                <Button
                  className="w-full"
                  onClick={() => handleSelectPlan(plan.id)}
                  variant={plan.popular ? "default" : "outline"}
                >
                  Seleccionar Plan
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
