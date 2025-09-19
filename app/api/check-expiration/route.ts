import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export const dynamic = "force-dynamic"

export async function POST() {
  try {
    const supabase = await createClient()

    // Ejecutar la función para verificar y expirar suscripciones
    const { data, error } = await supabase.rpc("check_and_expire_subscriptions")

    if (error) {
      console.error("Error checking expiration:", error)
      return NextResponse.json({ success: false, message: "Error verificando expiraciones" }, { status: 500 })
    }

    return NextResponse.json(data)
  } catch (error) {
    console.error("Error in check-expiration route:", error)
    return NextResponse.json({ success: false, message: "Error interno del servidor" }, { status: 500 })
  }
}

// También permitir GET para facilitar llamadas desde cron jobs externos
export async function GET() {
  return POST()
}
