"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import type { User } from "@supabase/supabase-js"

export default function BienvenidaPage() {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const getUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        router.replace("/auth/login")
        return
      }

      setUser(user)
      setIsLoading(false)
    }

    getUser()
  }, [supabase.auth, router])

  const handleContinue = () => {
    router.replace("/sistema")
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.replace("/auth/login")
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="text-muted-foreground mt-2">Cargando...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-3xl">¡Bienvenido!</CardTitle>
            <CardDescription>Has iniciado sesión exitosamente</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="text-center space-y-2">
              <p className="text-lg font-medium">Hola, {user?.email}</p>
              <p className="text-muted-foreground">Estás listo para comenzar a gestionar tus clientes y documentos</p>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="bg-muted p-3 rounded-lg text-center">
                  <p className="font-medium">Gestión de Clientes</p>
                  <p className="text-muted-foreground">Agregar y administrar</p>
                </div>
                <div className="bg-muted p-3 rounded-lg text-center">
                  <p className="font-medium">Documentos</p>
                  <p className="text-muted-foreground">Subir y organizar</p>
                </div>
              </div>

              <div className="space-y-3">
                <Button onClick={handleContinue} className="w-full" size="lg">
                  Acceder al Sistema
                </Button>
                <Button onClick={handleLogout} variant="outline" className="w-full bg-transparent">
                  Cerrar Sesión
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
