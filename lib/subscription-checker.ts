"use client"

// Utilidad para verificar expiraciones desde el cliente
export async function checkSubscriptionExpiration() {
  try {
    const response = await fetch("/api/check-expiration", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    })

    if (!response.ok) {
      throw new Error("Error checking subscription expiration")
    }

    const data = await response.json()
    return data
  } catch (error) {
    console.error("Error checking subscription expiration:", error)
    return { success: false, message: "Error verificando expiraciones" }
  }
}

// Hook para usar en componentes React
import { useEffect, useState } from "react"

export function useSubscriptionChecker(intervalMinutes = 60) {
  const [lastCheck, setLastCheck] = useState<Date | null>(null)
  const [isChecking, setIsChecking] = useState(false)

  useEffect(() => {
    const checkExpiration = async () => {
      if (isChecking) return

      setIsChecking(true)
      try {
        const result = await checkSubscriptionExpiration()
        setLastCheck(new Date())

        if (result.expired_count > 0) {
          console.log(`[Subscription Checker] ${result.message}`)
        }
      } catch (error) {
        console.error("[Subscription Checker] Error:", error)
      } finally {
        setIsChecking(false)
      }
    }

    // Verificar inmediatamente
    checkExpiration()

    // Configurar intervalo
    const interval = setInterval(checkExpiration, intervalMinutes * 60 * 1000)

    return () => clearInterval(interval)
  }, [intervalMinutes, isChecking])

  return { lastCheck, isChecking }
}
