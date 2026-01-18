import { useState, useEffect } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import {
  User,
  Mail,
  Phone,
  Shield,
  Calendar,
  Clock,
  Loader2,
  Save,
  ArrowLeft,
} from "lucide-react";
import { Link } from "wouter";
import { format } from "date-fns";
import { es } from "date-fns/locale";

export default function Profile() {
  const { user, isAuthenticated } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [whatsappPhone, setWhatsappPhone] = useState("");
  const [hasChanges, setHasChanges] = useState(false);

  const { data: profile, isLoading: profileLoading, refetch } = trpc.profile.get.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );

  const updateMutation = trpc.profile.update.useMutation({
    onSuccess: () => {
      toast.success("Perfil actualizado correctamente");
      setHasChanges(false);
      refetch();
    },
    onError: (error) => {
      toast.error(`Error al actualizar: ${error.message}`);
    },
  });

  // Cargar datos del perfil cuando estén disponibles
  useEffect(() => {
    if (profile) {
      setName(profile.name || "");
      setEmail(profile.email || "");
      setWhatsappPhone(profile.whatsappPhone || "");
    }
  }, [profile]);

  // Detectar cambios
  useEffect(() => {
    if (profile) {
      const nameChanged = name !== (profile.name || "");
      const emailChanged = email !== (profile.email || "");
      const phoneChanged = whatsappPhone !== (profile.whatsappPhone || "");
      setHasChanges(nameChanged || emailChanged || phoneChanged);
    }
  }, [name, email, whatsappPhone, profile]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const updates: { name?: string; email?: string | null; whatsappPhone?: string | null } = {};
    
    if (name !== (profile?.name || "")) {
      updates.name = name;
    }
    if (email !== (profile?.email || "")) {
      updates.email = email || null;
    }
    if (whatsappPhone !== (profile?.whatsappPhone || "")) {
      updates.whatsappPhone = whatsappPhone || null;
    }

    if (Object.keys(updates).length > 0) {
      updateMutation.mutate(updates);
    }
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case "admin":
        return (
          <Badge className="bg-[#2E3376] text-white">
            <Shield className="h-3 w-3 mr-1" />
            Administrador
          </Badge>
        );
      case "agent":
        return (
          <Badge className="bg-amber-500 text-white">
            <Shield className="h-3 w-3 mr-1" />
            Agente
          </Badge>
        );
      default:
        return (
          <Badge variant="secondary">
            <User className="h-3 w-3 mr-1" />
            Usuario
          </Badge>
        );
    }
  };

  const formatDate = (date: Date | string | null) => {
    if (!date) return "No disponible";
    return format(new Date(date), "d 'de' MMMM 'de' yyyy, HH:mm", { locale: es });
  };

  if (profileLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#2E3376]" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle>Acceso Requerido</CardTitle>
            <CardDescription>
              Debes iniciar sesión para ver tu perfil
            </CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center">
            <Link href="/">
              <Button>Volver al Inicio</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container max-w-2xl">
        {/* Header */}
        <div className="mb-6">
          <Link href="/">
            <Button variant="ghost" size="sm" className="mb-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Volver
            </Button>
          </Link>
          <h1 className="text-3xl font-bold text-[#2E3376]">Mi Perfil</h1>
          <p className="text-muted-foreground mt-1">
            Administra tu información personal y preferencias
          </p>
        </div>

        {/* Información del Rol */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Shield className="h-5 w-5 text-[#2E3376]" />
              Rol y Permisos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-2">Tu rol actual:</p>
                {profile && getRoleBadge(profile.role)}
              </div>
              <div className="text-right text-sm text-muted-foreground">
                {profile?.role === "admin" && (
                  <p>Tienes acceso completo al sistema</p>
                )}
                {profile?.role === "agent" && (
                  <p>Puedes crear y gestionar propiedades</p>
                )}
                {profile?.role === "user" && (
                  <p>Puedes guardar favoritos y recibir notificaciones</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Formulario de Perfil */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <User className="h-5 w-5 text-[#2E3376]" />
              Información Personal
            </CardTitle>
            <CardDescription>
              Actualiza tu información de contacto
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name" className="flex items-center gap-2">
                  <User className="h-4 w-4" />
                  Nombre
                </Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Tu nombre completo"
                  className="max-w-md"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  Correo Electrónico
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tu@email.com"
                  className="max-w-md"
                />
                <p className="text-xs text-muted-foreground">
                  Se usará para notificaciones por correo
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="whatsappPhone" className="flex items-center gap-2">
                  <Phone className="h-4 w-4" />
                  Teléfono WhatsApp
                </Label>
                <Input
                  id="whatsappPhone"
                  type="tel"
                  value={whatsappPhone}
                  onChange={(e) => setWhatsappPhone(e.target.value)}
                  placeholder="+598 99 123 456"
                  className="max-w-md"
                />
                <p className="text-xs text-muted-foreground">
                  Se usará para notificaciones por WhatsApp
                </p>
              </div>

              <Separator className="my-4" />

              <div className="flex items-center gap-4">
                <Button
                  type="submit"
                  disabled={!hasChanges || updateMutation.isPending}
                  className="bg-[#2E3376] hover:bg-[#252a5f]"
                >
                  {updateMutation.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Guardando...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4 mr-2" />
                      Guardar Cambios
                    </>
                  )}
                </Button>
                {hasChanges && (
                  <span className="text-sm text-amber-600">
                    Tienes cambios sin guardar
                  </span>
                )}
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Información de la Cuenta */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Calendar className="h-5 w-5 text-[#2E3376]" />
              Información de la Cuenta
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between py-2 border-b">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  Cuenta creada
                </div>
                <span className="text-sm font-medium">
                  {profile && formatDate(profile.createdAt)}
                </span>
              </div>
              <div className="flex items-center justify-between py-2 border-b">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="h-4 w-4" />
                  Último acceso
                </div>
                <span className="text-sm font-medium">
                  {profile && formatDate(profile.lastSignedIn)}
                </span>
              </div>
              <div className="flex items-center justify-between py-2">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <User className="h-4 w-4" />
                  ID de Usuario
                </div>
                <span className="text-sm font-mono bg-gray-100 px-2 py-1 rounded">
                  {profile?.id}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Enlaces Rápidos */}
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/favorites">
            <Button variant="outline" size="sm">
              Mis Favoritos
            </Button>
          </Link>
          <Link href="/notification-preferences">
            <Button variant="outline" size="sm">
              Preferencias de Notificaciones
            </Button>
          </Link>
          {(profile?.role === "admin" || profile?.role === "agent") && (
            <Link href="/admin">
              <Button variant="outline" size="sm">
                Panel de Administración
              </Button>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
