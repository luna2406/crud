import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { SistemaLayout } from "@/components/sistema-layout"
import { ClientesGrid } from "@/components/clientes-grid"

export default async function SistemaPage() {
  const supabase = await createClient()

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()
  if (error || !user) {
    redirect("/auth/login")
  }

  return (
    <SistemaLayout user={user}>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Gestión de Clientes</h1>
          <p className="text-muted-foreground">Administra tu cartera de clientes y sus documentos</p>
        </div>
        <ClientesGrid />
      </div>
    </SistemaLayout>
  )
}
