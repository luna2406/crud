import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { SistemaLayout } from "@/components/sistema-layout"
import { DocumentosCliente } from "@/components/documentos-cliente"

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function ClientePage({ params }: PageProps) {
  const { id } = await params
  const supabase = await createClient()

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()
  if (error || !user) {
    redirect("/auth/login")
  }

  // Obtener información del cliente
  const { data: cliente, error: clienteError } = await supabase
    .from("clientes")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single()

  if (clienteError || !cliente) {
    redirect("/sistema")
  }

  return (
    <SistemaLayout user={user}>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">
            {cliente.nombre} {cliente.apellido}
          </h1>
          <p className="text-muted-foreground">{cliente.empresa}</p>
        </div>
        <DocumentosCliente clienteId={id} cliente={cliente} />
      </div>
    </SistemaLayout>
  )
}
