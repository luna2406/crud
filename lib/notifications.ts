import { toast } from "sonner"

// Tipos de notificaciones
export const notifications = {
  // Notificaciones de éxito
  success: {
    clienteCreado: () => toast.success("Cliente creado exitosamente"),
    clienteActualizado: () => toast.success("Cliente actualizado correctamente"),
    clienteEliminado: () => toast.success("Cliente eliminado correctamente"),
    documentoSubido: () => toast.success("Documento subido exitosamente"),
    documentoEliminado: () => toast.success("Documento eliminado correctamente"),
    perfilActualizado: () => toast.success("Perfil actualizado correctamente"),
    fotoActualizada: () => toast.success("Foto de perfil actualizada"),
    sesionIniciada: () => toast.success("Sesión iniciada correctamente"),
    sesionCerrada: () => toast.success("Sesión cerrada correctamente"),
    passwordReset: () => toast.success("Enlace de recuperación enviado al correo"),
    passwordChanged: () => toast.success("Contraseña cambiada exitosamente"),
  },

  // Notificaciones de error
  error: {
    clienteNoCreado: () => toast.error("Error al crear el cliente"),
    clienteNoActualizado: () => toast.error("Error al actualizar el cliente"),
    clienteNoEliminado: () => toast.error("Error al eliminar el cliente"),
    documentoNoSubido: () => toast.error("Error al subir el documento"),
    documentoNoEliminado: () => toast.error("Error al eliminar el documento"),
    perfilNoActualizado: () => toast.error("Error al actualizar el perfil"),
    fotoNoActualizada: () => toast.error("Error al actualizar la foto"),
    credencialesInvalidas: () => toast.error("Credenciales inválidas"),
    sesionExpirada: () => toast.error("Sesión expirada. Inicia sesión nuevamente"),
    errorGeneral: (mensaje?: string) => toast.error(mensaje || "Ha ocurrido un error inesperado"),
    limiteUsuarios: () => toast.error("Se ha alcanzado el límite máximo de usuarios"),
    archivoMuyGrande: () => toast.error("El archivo es demasiado grande (máximo 10MB)"),
    formatoNoValido: () => toast.error("Formato de archivo no válido"),
  },

  // Notificaciones de información
  info: {
    cargando: () => toast.loading("Procesando..."),
    guardando: () => toast.loading("Guardando cambios..."),
    eliminando: () => toast.loading("Eliminando..."),
    subiendo: () => toast.loading("Subiendo archivo..."),
    verificarEmail: () => toast.info("Verifica tu correo electrónico para continuar"),
    cambiosGuardados: () => toast.info("Todos los cambios han sido guardados"),
    sincronizando: () => toast.info("Sincronizando datos..."),
  },

  // Notificaciones de advertencia
  warning: {
    camposRequeridos: () => toast.warning("Por favor completa todos los campos requeridos"),
    passwordsNoCoinciden: () => toast.warning("Las contraseñas no coinciden"),
    emailYaRegistrado: () => toast.warning("Este correo ya está registrado"),
    confirmarEliminacion: () => toast.warning("Esta acción no se puede deshacer"),
    conexionLenta: () => toast.warning("Conexión lenta detectada"),
    datosNoGuardados: () => toast.warning("Tienes cambios sin guardar"),
  },

  // Notificaciones personalizadas
  custom: {
    bienvenida: (nombre: string) =>
      toast.success(`¡Bienvenido ${nombre}!`, {
        description: "Tu sesión ha sido iniciada correctamente",
        duration: 5000,
      }),

    nuevoCliente: (nombre: string) =>
      toast.success("Cliente agregado", {
        description: `${nombre} ha sido añadido al sistema`,
        action: {
          label: "Ver",
          onClick: () => console.log("Ver cliente"),
        },
      }),

    documentoSubido: (nombre: string, cliente: string) =>
      toast.success("Documento subido", {
        description: `${nombre} añadido a ${cliente}`,
        duration: 6000,
      }),

    recordatorio: (mensaje: string) =>
      toast.info("Recordatorio", {
        description: mensaje,
        duration: 8000,
      }),
  },

  // Utilidades
  dismiss: (id?: string | number) => toast.dismiss(id),
  dismissAll: () => toast.dismiss(),

  // Promesas (para operaciones async)
  promise: (
    promise: Promise<any>,
    {
      loading,
      success,
      error,
    }: { loading: string; success: string | ((data: any) => string); error: string | ((error: any) => string) },
  ) => toast.promise(promise, { loading, success, error }),
}

// Helpers para operaciones comunes
export const notifyOperation = {
  async create<T>(
    operation: () => Promise<T>,
    { entity, onSuccess, onError }: { entity: string; onSuccess?: (data: T) => void; onError?: (error: any) => void },
  ) {
    const promise = operation()

    toast.promise(promise, {
      loading: `Creando ${entity}...`,
      success: (data) => {
        onSuccess?.(data)
        return `${entity} creado exitosamente`
      },
      error: (error) => {
        onError?.(error)
        return `Error al crear ${entity}`
      },
    })

    return promise
  },

  async update<T>(
    operation: () => Promise<T>,
    { entity, onSuccess, onError }: { entity: string; onSuccess?: (data: T) => void; onError?: (error: any) => void },
  ) {
    const promise = operation()

    toast.promise(promise, {
      loading: `Actualizando ${entity}...`,
      success: (data) => {
        onSuccess?.(data)
        return `${entity} actualizado exitosamente`
      },
      error: (error) => {
        onError?.(error)
        return `Error al actualizar ${entity}`
      },
    })

    return promise
  },

  async delete<T>(
    operation: () => Promise<T>,
    { entity, onSuccess, onError }: { entity: string; onSuccess?: (data: T) => void; onError?: (error: any) => void },
  ) {
    const promise = operation()

    toast.promise(promise, {
      loading: `Eliminando ${entity}...`,
      success: (data) => {
        onSuccess?.(data)
        return `${entity} eliminado exitosamente`
      },
      error: (error) => {
        onError?.(error)
        return `Error al eliminar ${entity}`
      },
    })

    return promise
  },
}
