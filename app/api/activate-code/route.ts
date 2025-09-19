import { createClient } from "@/lib/supabase/server"
import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { code } = await request.json()

    if (!code || typeof code !== "string") {
      return NextResponse.json({ success: false, message: "Código requerido" }, { status: 400 })
    }

    // Verificar autenticación
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ success: false, message: "Usuario no autenticado" }, { status: 401 })
    }

    // Llamar a la función de validación y uso del código
    const { data, error } = await supabase.rpc("validate_and_use_activation_code", {
      codigo: code.trim().toUpperCase(),
      usuario_id: user.id,
    })

    if (error) {
      console.error("Error validating activation code:", error)
      return NextResponse.json({ success: false, message: "Error interno del servidor" }, { status: 500 })
    }

    return NextResponse.json(data)
  } catch (error) {
    console.error("Error in activate-code route:", error)
    return NextResponse.json({ success: false, message: "Error interno del servidor" }, { status: 500 })
  }
}
