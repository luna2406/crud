import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export const dynamic = "force-dynamic"

export async function GET() {
  try {
    const supabase = await createClient()

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const { data: subscription } = await supabase
      .from("suscripciones_usuario")
      .select("*")
      .eq("user_id", user.id)
      .eq("estado", "activa")
      .gt("fecha_fin", new Date().toISOString())
      .single()

    const hasActiveSubscription = !!subscription

    // Contar clientes actuales
    const { count: currentClientCount } = await supabase
      .from("clientes")
      .select("*", { count: "exact", head: true })
      .eq("user_id", user.id)

    const clientLimit = hasActiveSubscription ? -1 : 2 // -1 significa ilimitado
    const canAddMore = hasActiveSubscription || (currentClientCount || 0) < 2

    return NextResponse.json({
      hasActiveSubscription,
      clientLimit,
      currentClientCount: currentClientCount || 0,
      canAddMore,
      subscriptionDetails: subscription
        ? {
            plan_id: subscription.plan_id,
            fecha_fin: subscription.fecha_fin,
            metodo_pago: subscription.metodo_pago,
          }
        : null,
    })
  } catch (error) {
    console.error("Error checking subscription status:", error)
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}
