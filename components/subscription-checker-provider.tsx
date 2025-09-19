"use client"

import type React from "react"

import { useSubscriptionChecker } from "@/lib/subscription-checker"
import { useEffect } from "react"
import { createClient } from "@/lib/supabase/client"

export function SubscriptionCheckerProvider({ children }: { children: React.ReactNode }) {
  const { lastCheck, isChecking } = useSubscriptionChecker(60) // Check every 60 minutes
  const supabase = createClient()

  useEffect(() => {
    // Only run subscription checker for authenticated users
    const checkAuth = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (user && lastCheck) {
        console.log(`[Subscription Checker] Last check: ${lastCheck.toLocaleTimeString()}`)
      }
    }

    checkAuth()
  }, [lastCheck, supabase.auth])

  return <>{children}</>
}
