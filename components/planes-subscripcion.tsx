"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Check, Crown, Calendar, Users, AlertTriangle, Key } from "lucide-react"
import { useRouter } from "next/navigation"

interface CurrentSubscription {
  id: string
  plan_nombre: string
  fecha_fin: string
  estado: string
}

export function PlanesSubscripcion() {
  const [currentSubscription, setCurrentSubscription] = useState<CurrentSubscription | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const supabase = createClient()
  const router = useRouter()

  useEffect(() => {
    fetchCurrentSubscription()
  }, [])

  const fetchCurrentSubscription = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return

      const { data, error } = await supabase
        .from("suscripciones_usuario")
        .select(`
          id,
          fecha_fin,
          estado,
          planes_suscripcion!inner(nombre)
        `)
        .eq("user_id", user.id)
        .eq("estado", "activa")
        .gt("fecha_fin", new Date().toISOString())
        .single()

      if (error && error.code !== "PGRST116") throw error

      if (data) {
        setCurrentSubscription({
          id: data.id,
          plan_nombre: data.planes_suscripcion.nombre,
          fecha_fin: data.fecha_fin,
          estado: data.estado,
        })
      }
    } catch (error) {
      console.error("Error fetching current subscription:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleActivateCode = () => {
    router.push("/sistema/activar")
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("es-ES", {
      year: "numeric",
      month: "long",
      day: "numeric",
    })
  }

  const plans = [
    {
      name: "Semanal",
      duration: "7 días",
      price: "S/ 15",
      features: ["Clientes ilimitados", "Gestión de documentos", "Soporte por email", "Acceso por 7 días"],
    },
    {
      name: "Quincenal",
      duration: "15 días",
      price: "S/ 30",
      features: [
        "Clientes ilimitados",
        "Gestión de documentos",
        "Soporte por email",
        "Acceso por 15 días",
        "Prioridad en soporte",
      ],
    },
    {
      name: "Mensual",
      duration: "30 días",
      price: "S/ 60",
      features: [
        "Clientes ilimitados",
        "Gestión de documentos",
        "Soporte por email",
        "Acceso por 30 días",
        "Prioridad en soporte",
        "Funciones premium",
      ],
    },
  ]

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (error) {
    return (
      <Alert className="border-red-200 bg-red-50">
        <AlertTriangle className="h-4 w-4 text-red-600" />
        <AlertDescription className="text-red-800">{error}</AlertDescription>
      </Alert>
    )
  }

  return (
    <div className="space-y-6">
      {currentSubscription && (
        <Alert className="border-green-200 bg-green-50">
          <Crown className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-800">
            <strong>Suscripción Activa:</strong> Plan {currentSubscription.plan_nombre} válido hasta el{" "}
            {formatDate(currentSubscription.fecha_fin)}
          </AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((plan, index) => (
          <Card
            key={plan.name}
            className={`relative ${
              plan.name === "Mensual" ? "border-primary shadow-lg scale-105" : "hover:shadow-md transition-shadow"
            }`}
          >
            {plan.name === "Mensual" && (
              <Badge className="absolute -top-2 left-1/2 transform -translate-x-1/2 bg-primary">Más Popular</Badge>
            )}
            <CardHeader className="text-center">
              <CardTitle className="flex items-center justify-center gap-2">
                <Calendar className="h-5 w-5" />
                Plan {plan.name}
              </CardTitle>
              <CardDescription>Clientes ilimitados por {plan.duration}</CardDescription>
              <div className="mt-4">
                <span className="text-3xl font-bold">{plan.price}</span>
                <span className="text-muted-foreground"> / {plan.duration}</span>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                {plan.features.map((feature, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-green-600" />
                    <span className="text-sm">{feature}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="text-center space-y-6">
        <Card className="bg-primary/5 border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center justify-center gap-2">
              <Key className="h-5 w-5" />
              ¿Cómo activar tu plan?
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div className="text-center">
                <div className="bg-primary/10 rounded-full w-8 h-8 flex items-center justify-center mx-auto mb-2">
                  <span className="font-bold">1</span>
                </div>
                <p>
                  <strong>Realiza tu pago</strong>
                </p>
                <p className="text-muted-foreground">Por Yape, Plin o transferencia bancaria</p>
              </div>
              <div className="text-center">
                <div className="bg-primary/10 rounded-full w-8 h-8 flex items-center justify-center mx-auto mb-2">
                  <span className="font-bold">2</span>
                </div>
                <p>
                  <strong>Recibe tu código</strong>
                </p>
                <p className="text-muted-foreground">Te enviaremos un código de activación único</p>
              </div>
              <div className="text-center">
                <div className="bg-primary/10 rounded-full w-8 h-8 flex items-center justify-center mx-auto mb-2">
                  <span className="font-bold">3</span>
                </div>
                <p>
                  <strong>Activa tu plan</strong>
                </p>
                <p className="text-muted-foreground">Ingresa el código y disfruta clientes ilimitados</p>
              </div>
            </div>

            <Button onClick={handleActivateCode} className="w-full max-w-sm mx-auto" size="lg">
              <Key className="mr-2 h-4 w-4" />
              Tengo un código de activación
            </Button>
          </CardContent>
        </Card>

        <div className="bg-muted/50 rounded-lg p-6">
          <h3 className="font-semibold mb-2">Plan Gratuito</h3>
          <div className="flex items-center justify-center gap-2 text-muted-foreground mb-4">
            <Users className="h-4 w-4" />
            <span>Hasta 2 clientes</span>
          </div>
          <p className="text-sm text-muted-foreground">
            Perfecto para empezar. Puedes gestionar hasta 2 clientes sin costo alguno.
          </p>
        </div>

        <p className="text-xs text-muted-foreground">
          Los planes se activan automáticamente al ingresar el código y se desactivan automáticamente al vencer.
        </p>
      </div>
    </div>
  )
}
