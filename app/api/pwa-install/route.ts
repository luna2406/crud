import { NextResponse } from "next/server"

export async function POST() {
  // Esta ruta puede ser utilizada para tracking de instalaciones PWA
  return NextResponse.json({
    success: true,
    message: "PWA installation tracked",
  })
}
