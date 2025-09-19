"use client"

import type React from "react"

import { useEffect, useState, useRef } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Progress } from "@/components/ui/progress"
import { Upload, FileText, Download, Trash2, Eye, Search } from "lucide-react"
import { useRouter } from "next/navigation"

interface Documento {
  id: string
  nombre: string
  tipo_archivo: string
  tamaño_archivo: number
  url_archivo: string
  created_at: string
}

interface Cliente {
  id: string
  nombre: string
  apellido: string
  empresa: string
}

interface DocumentosClienteProps {
  clienteId: string
  cliente: Cliente
}

export function DocumentosCliente({ clienteId, cliente }: DocumentosClienteProps) {
  const [documentos, setDocumentos] = useState<Documento[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [fileName, setFileName] = useState("")
  const fileInputRef = useRef<HTMLInputElement>(null)

  const supabase = createClient()
  const router = useRouter()

  useEffect(() => {
    fetchDocumentos()
  }, [clienteId])

  const fetchDocumentos = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return

      const { data, error } = await supabase
        .from("documentos")
        .select("*")
        .eq("cliente_id", clienteId)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })

      if (error) throw error
      setDocumentos(data || [])
    } catch (error) {
      console.error("Error fetching documentos:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setSelectedFile(file)
      setFileName(file.name)
    }
  }

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedFile) return

    setIsUploading(true)
    setUploadProgress(0)

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return

      // Simular progreso de subida
      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev >= 90) {
            clearInterval(progressInterval)
            return 90
          }
          return prev + 10
        })
      }, 200)

      // Subir archivo a Supabase Storage
      const fileExt = selectedFile.name.split(".").pop()
      const fileName = `${Date.now()}.${fileExt}`
      const filePath = `${user.id}/${clienteId}/${fileName}`

      const { error: uploadError } = await supabase.storage.from("documentos").upload(filePath, selectedFile)

      if (uploadError) throw uploadError

      // Obtener URL pública del archivo
      const {
        data: { publicUrl },
      } = supabase.storage.from("documentos").getPublicUrl(filePath)

      // Guardar información del documento en la base de datos
      const { error: dbError } = await supabase.from("documentos").insert({
        nombre: fileName || selectedFile.name,
        tipo_archivo: selectedFile.type,
        tamaño_archivo: selectedFile.size,
        url_archivo: publicUrl,
        cliente_id: clienteId,
        user_id: user.id,
      })

      if (dbError) throw dbError

      clearInterval(progressInterval)
      setUploadProgress(100)

      setTimeout(() => {
        setIsDialogOpen(false)
        setSelectedFile(null)
        setFileName("")
        setUploadProgress(0)
        fetchDocumentos()
      }, 500)
    } catch (error) {
      console.error("Error uploading document:", error)
    } finally {
      setIsUploading(false)
    }
  }

  const handleDelete = async (id: string, url: string) => {
    if (!confirm("¿Estás seguro de que quieres eliminar este documento?")) return

    try {
      // Extraer el path del archivo de la URL
      const urlParts = url.split("/")
      const filePath = urlParts.slice(-3).join("/") // user_id/cliente_id/filename

      // Eliminar archivo del storage
      const { error: storageError } = await supabase.storage.from("documentos").remove([filePath])

      if (storageError) console.error("Error deleting file from storage:", storageError)

      // Eliminar registro de la base de datos
      const { error: dbError } = await supabase.from("documentos").delete().eq("id", id)

      if (dbError) throw dbError

      fetchDocumentos()
    } catch (error) {
      console.error("Error deleting document:", error)
    }
  }

  const handleDownload = (url: string, nombre: string) => {
    const link = document.createElement("a")
    link.href = url
    link.download = nombre
    link.target = "_blank"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const handleView = (url: string) => {
    window.open(url, "_blank")
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
  }

  const getFileIcon = (tipo: string) => {
    if (tipo.includes("image")) return "🖼️"
    if (tipo.includes("pdf")) return "📄"
    if (tipo.includes("excel") || tipo.includes("spreadsheet")) return "📊"
    if (tipo.includes("word") || tipo.includes("document")) return "📝"
    return "📎"
  }

  const filteredDocumentos = documentos.filter((doc) => doc.nombre.toLowerCase().includes(searchTerm.toLowerCase()))

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4 justify-between">
        <Button variant="outline" onClick={() => router.back()}>
          ← Volver a Clientes
        </Button>
        <div className="flex gap-4">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Buscar documentos..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Upload className="mr-2 h-4 w-4" />
                Subir Documento
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Subir Documento</DialogTitle>
                <DialogDescription>Selecciona un archivo para subir al cliente {cliente.nombre}</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleUpload} className="space-y-4">
                <div>
                  <Label htmlFor="file">Archivo</Label>
                  <Input
                    id="file"
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileSelect}
                    accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png,.gif"
                    required
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Formatos soportados: PDF, Word, Excel, Imágenes (máx. 10MB)
                  </p>
                </div>
                {selectedFile && (
                  <div>
                    <Label htmlFor="fileName">Nombre del documento</Label>
                    <Input
                      id="fileName"
                      value={fileName}
                      onChange={(e) => setFileName(e.target.value)}
                      placeholder="Nombre del documento"
                      required
                    />
                  </div>
                )}
                {isUploading && (
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Subiendo...</span>
                      <span>{uploadProgress}%</span>
                    </div>
                    <Progress value={uploadProgress} />
                  </div>
                )}
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)} disabled={isUploading}>
                    Cancelar
                  </Button>
                  <Button type="submit" disabled={!selectedFile || isUploading}>
                    {isUploading ? "Subiendo..." : "Subir"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {filteredDocumentos.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <FileText className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No hay documentos</h3>
            <p className="text-muted-foreground text-center mb-4">
              {searchTerm
                ? "No se encontraron documentos con ese término de búsqueda"
                : "Comienza subiendo el primer documento para este cliente"}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDocumentos.map((documento) => (
            <Card key={documento.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <span className="text-2xl">{getFileIcon(documento.tipo_archivo)}</span>
                    <span className="truncate">{documento.nombre}</span>
                  </span>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleView(documento.url_archivo)}
                      title="Ver documento"
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDownload(documento.url_archivo, documento.nombre)}
                      title="Descargar"
                    >
                      <Download className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(documento.id, documento.url_archivo)}
                      title="Eliminar"
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardTitle>
                <CardDescription>{formatFileSize(documento.tamaño_archivo)}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-sm text-muted-foreground">
                  <p>Subido: {new Date(documento.created_at).toLocaleDateString("es-ES")}</p>
                  <p>Tipo: {documento.tipo_archivo}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
