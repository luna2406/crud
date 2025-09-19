"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Plus, Search, Edit, Trash2, FileText, Upload, X, Crown, AlertTriangle } from "lucide-react"
import { useRouter } from "next/navigation"
import { Users } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import Link from "next/link"

interface Cliente {
  id: string
  nombre: string
  apellido: string
  email: string
  telefono: string
  empresa: string
  direccion: string
  ciudad: string
  pais: string
  notas: string
  avatar_url?: string
  created_at: string
}

interface SubscriptionStatus {
  hasActiveSubscription: boolean
  clientLimit: number
  currentClientCount: number
  canAddMore: boolean
}

export function ClientesGrid() {
  const [clientes, setClientes] = useState<Cliente[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingCliente, setEditingCliente] = useState<Cliente | null>(null)
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false)
  const [subscriptionStatus, setSubscriptionStatus] = useState<SubscriptionStatus | null>(null)
  const [formData, setFormData] = useState({
    nombre: "",
    apellido: "",
    email: "",
    telefono: "",
    empresa: "",
    direccion: "",
    ciudad: "",
    pais: "",
    notas: "",
    avatar_url: "",
  })

  const supabase = createClient()
  const router = useRouter()

  useEffect(() => {
    fetchClientes()
    checkSubscriptionStatus()
  }, [])

  const checkSubscriptionStatus = async () => {
    try {
      const response = await fetch("/api/subscription-status")
      if (response.ok) {
        const data = await response.json()
        setSubscriptionStatus(data)
      }
    } catch (error) {
      console.error("Error checking subscription status:", error)
    }
  }

  const fetchClientes = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return

      const { data, error } = await supabase
        .from("clientes")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })

      if (error) throw error
      setClientes(data || [])
    } catch (error) {
      console.error("Error fetching clientes:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleAvatarUpload = async (file: File) => {
    setIsUploadingAvatar(true)
    try {
      const formData = new FormData()
      formData.append("file", file)

      const response = await fetch("/api/upload-avatar", {
        method: "POST",
        body: formData,
      })

      if (!response.ok) {
        throw new Error("Error al subir la imagen")
      }

      const { url } = await response.json()
      setFormData((prev) => ({ ...prev, avatar_url: url }))
    } catch (error) {
      console.error("Error uploading avatar:", error)
      alert("Error al subir la imagen. Inténtalo de nuevo.")
    } finally {
      setIsUploadingAvatar(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!editingCliente && subscriptionStatus && !subscriptionStatus.canAddMore) {
      alert("Has alcanzado el límite de clientes gratuitos. Actualiza tu plan para agregar más clientes.")
      return
    }

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return

      if (editingCliente) {
        const { error } = await supabase
          .from("clientes")
          .update({ ...formData, updated_at: new Date().toISOString() })
          .eq("id", editingCliente.id)
        if (error) throw error
      } else {
        const { error } = await supabase.from("clientes").insert({
          ...formData,
          user_id: user.id,
        })
        if (error) throw error
      }

      setIsDialogOpen(false)
      setEditingCliente(null)
      setFormData({
        nombre: "",
        apellido: "",
        email: "",
        telefono: "",
        empresa: "",
        direccion: "",
        ciudad: "",
        pais: "",
        notas: "",
        avatar_url: "",
      })
      fetchClientes()
      checkSubscriptionStatus() // Actualizar estado de suscripción después de agregar cliente
    } catch (error) {
      console.error("Error saving cliente:", error)
    }
  }

  const handleEdit = (cliente: Cliente) => {
    setEditingCliente(cliente)
    setFormData({
      nombre: cliente.nombre,
      apellido: cliente.apellido,
      email: cliente.email,
      telefono: cliente.telefono,
      empresa: cliente.empresa,
      direccion: cliente.direccion,
      ciudad: cliente.ciudad,
      pais: cliente.pais,
      notas: cliente.notas,
      avatar_url: cliente.avatar_url || "",
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm("¿Estás seguro de que quieres eliminar este cliente?")) return

    try {
      const { error } = await supabase.from("clientes").delete().eq("id", id)
      if (error) throw error
      fetchClientes()
      checkSubscriptionStatus() // Actualizar estado después de eliminar
    } catch (error) {
      console.error("Error deleting cliente:", error)
    }
  }

  const filteredClientes = clientes.filter(
    (cliente) =>
      cliente.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cliente.apellido.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cliente.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cliente.empresa.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {subscriptionStatus && (
        <div className="space-y-4">
          {subscriptionStatus.hasActiveSubscription ? (
            <div className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 rounded-lg">
              <Crown className="h-4 w-4 text-emerald-600" />
              <span className="text-sm font-medium text-emerald-800">Plan Premium</span>
              <span className="text-xs text-emerald-600">• Clientes ilimitados</span>
            </div>
          ) : (
            <Alert
              className={
                subscriptionStatus.canAddMore ? "border-blue-200 bg-blue-50" : "border-orange-200 bg-orange-50"
              }
            >
              <AlertTriangle
                className={`h-4 w-4 ${subscriptionStatus.canAddMore ? "text-blue-600" : "text-orange-600"}`}
              />
              <AlertDescription className={subscriptionStatus.canAddMore ? "text-blue-800" : "text-orange-800"}>
                <strong>Plan Gratuito</strong> - {subscriptionStatus.currentClientCount} de{" "}
                {subscriptionStatus.clientLimit} clientes utilizados.
                {!subscriptionStatus.canAddMore && (
                  <span className="block mt-1">
                    Has alcanzado el límite.{" "}
                    <Link href="/sistema/activar" className="underline font-medium">
                      Activa tu plan premium
                    </Link>{" "}
                    para agregar más clientes.
                  </span>
                )}
              </AlertDescription>
            </Alert>
          )}
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-4 justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="Buscar clientes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button
              onClick={() => setEditingCliente(null)}
              disabled={subscriptionStatus && !subscriptionStatus.canAddMore && !editingCliente}
            >
              <Plus className="mr-2 h-4 w-4" />
              Nuevo Cliente
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingCliente ? "Editar Cliente" : "Nuevo Cliente"}</DialogTitle>
              <DialogDescription>
                {editingCliente ? "Modifica los datos del cliente" : "Completa la información del nuevo cliente"}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex flex-col items-center space-y-4">
                <div className="relative">
                  <Avatar className="h-24 w-24">
                    <AvatarImage src={formData.avatar_url || "/placeholder.svg"} alt="Avatar del cliente" />
                    <AvatarFallback className="text-lg">
                      {formData.nombre.charAt(0)}
                      {formData.apellido.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  {formData.avatar_url && (
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      className="absolute -top-2 -right-2 h-6 w-6 rounded-full p-0"
                      onClick={() => setFormData((prev) => ({ ...prev, avatar_url: "" }))}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  )}
                </div>
                <div>
                  <Label htmlFor="avatar" className="cursor-pointer">
                    <Button type="button" variant="outline" disabled={isUploadingAvatar} asChild>
                      <span>
                        <Upload className="mr-2 h-4 w-4" />
                        {isUploadingAvatar ? "Subiendo..." : "Subir Foto"}
                      </span>
                    </Button>
                  </Label>
                  <Input
                    id="avatar"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      if (file) handleAvatarUpload(file)
                    }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="nombre">Nombre</Label>
                  <Input
                    id="nombre"
                    value={formData.nombre}
                    onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="apellido">Apellido</Label>
                  <Input
                    id="apellido"
                    value={formData.apellido}
                    onChange={(e) => setFormData({ ...formData, apellido: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="telefono">Teléfono</Label>
                  <Input
                    id="telefono"
                    value={formData.telefono}
                    onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="empresa">Empresa</Label>
                <Input
                  id="empresa"
                  value={formData.empresa}
                  onChange={(e) => setFormData({ ...formData, empresa: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="direccion">Dirección</Label>
                <Input
                  id="direccion"
                  value={formData.direccion}
                  onChange={(e) => setFormData({ ...formData, direccion: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="ciudad">Ciudad</Label>
                  <Input
                    id="ciudad"
                    value={formData.ciudad}
                    onChange={(e) => setFormData({ ...formData, ciudad: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="pais">País</Label>
                  <Input
                    id="pais"
                    value={formData.pais}
                    onChange={(e) => setFormData({ ...formData, pais: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="notas">Notas</Label>
                <Textarea
                  id="notas"
                  value={formData.notas}
                  onChange={(e) => setFormData({ ...formData, notas: e.target.value })}
                  rows={3}
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancelar
                </Button>
                <Button type="submit">{editingCliente ? "Actualizar" : "Crear"}</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {filteredClientes.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Users className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No hay clientes</h3>
            <p className="text-muted-foreground text-center mb-4">
              {searchTerm
                ? "No se encontraron clientes con ese término de búsqueda"
                : "Comienza agregando tu primer cliente"}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredClientes.map((cliente) => (
            <Card key={cliente.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10">
                      <AvatarImage
                        src={cliente.avatar_url || "/placeholder.svg"}
                        alt={`${cliente.nombre} ${cliente.apellido}`}
                      />
                      <AvatarFallback>
                        {cliente.nombre.charAt(0)}
                        {cliente.apellido.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <span>
                      {cliente.nombre} {cliente.apellido}
                    </span>
                  </div>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => router.push(`/sistema/cliente/${cliente.id}`)}
                      title="Ver documentos"
                    >
                      <FileText className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => handleEdit(cliente)} title="Editar">
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(cliente.id)}
                      title="Eliminar"
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardTitle>
                <CardDescription>{cliente.empresa}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <p>
                    <strong>Email:</strong> {cliente.email}
                  </p>
                  {cliente.telefono && (
                    <p>
                      <strong>Teléfono:</strong> {cliente.telefono}
                    </p>
                  )}
                  {cliente.ciudad && (
                    <p>
                      <strong>Ubicación:</strong> {cliente.ciudad}
                      {cliente.pais && `, ${cliente.pais}`}
                    </p>
                  )}
                  {cliente.notas && (
                    <p>
                      <strong>Notas:</strong> {cliente.notas.substring(0, 100)}
                      {cliente.notas.length > 100 && "..."}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
