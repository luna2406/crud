import { createClient } from "@/lib/supabase/server"
import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()

    // Ejecutar la función para expirar suscripciones
    const { data, error } = await supabase.rpc("expire_subscriptions")

    if (error) {
      console.error("Error expiring subscriptions:", error)
      return NextResponse.json({ success: false, message: "Error expirando suscripciones" }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      message: `${data} suscripciones expiradas`,
      expired_count: data,
    })
  } catch (error) {
    console.error("Error in expire-subscriptions route:", error)
    return NextResponse.json({ success: false, message: "Error interno del servidor" }, { status: 500 })
  }
}
