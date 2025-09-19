import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function VerificacionPage() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">¡Gracias por registrarte!</CardTitle>
            <CardDescription>Verifica tu correo electrónico</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground text-center">
              Te hemos enviado un enlace de verificación a tu correo electrónico. Por favor, revisa tu bandeja de
              entrada y haz clic en el enlace para confirmar tu cuenta antes de iniciar sesión.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
