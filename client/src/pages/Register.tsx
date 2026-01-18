import { useState, useEffect } from "react";
import { useLocation, useRoute } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { 
  TrendingDown, 
  Heart, 
  Bell, 
  Search, 
  Home, 
  CheckCircle2,
  Sparkles,
  ArrowRight,
  BadgePercent,
  Star
} from "lucide-react";

export default function Register() {
  const [, params] = useRoute("/register/:code");
  const [, navigate] = useLocation();
  
  const invitationCode = params?.code || "";

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  // Validate invitation code
  const { data: validation, isLoading: isValidating } = trpc.invitations.validate.useQuery(
    { code: invitationCode },
    { enabled: !!invitationCode }
  );

  const registerMutation = trpc.leads.register.useMutation({
    onSuccess: () => {
      setIsSuccess(true);
      toast.success("¡Registro exitoso!", {
        description: "Te hemos registrado correctamente. Pronto recibirás novedades.",
      });
    },
    onError: (error) => {
      toast.error("Error al registrarse", {
        description: error.message,
      });
      setIsSubmitting(false);
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    registerMutation.mutate({
      ...formData,
      invitationCode: invitationCode || undefined,
    });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  // Benefits list
  const benefits = [
    {
      icon: TrendingDown,
      title: "Alertas de Bajada de Precio",
      description: "Recibe notificaciones instantáneas cuando las propiedades que te interesan bajen de precio. ¡No te pierdas ninguna oportunidad!",
      highlight: true,
    },
    {
      icon: Heart,
      title: "Guarda tus Favoritos",
      description: "Crea tu lista de propiedades favoritas y accede a ellas desde cualquier dispositivo.",
      highlight: false,
    },
    {
      icon: Bell,
      title: "Notificaciones Personalizadas",
      description: "Configura alertas para nuevas propiedades que coincidan con tus criterios de búsqueda.",
      highlight: false,
    },
    {
      icon: Search,
      title: "Búsquedas Guardadas",
      description: "Guarda tus búsquedas frecuentes y recibe actualizaciones automáticas.",
      highlight: false,
    },
  ];

  // Success state
  if (isSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#2E3376] via-[#1a1f4e] to-[#0f1235] flex items-center justify-center p-4">
        <Card className="w-full max-w-md bg-white/10 backdrop-blur-lg border-white/20 text-white">
          <CardContent className="pt-8 pb-8 text-center">
            <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="h-10 w-10 text-green-400" />
            </div>
            <h2 className="text-2xl font-bold mb-2">¡Registro Exitoso!</h2>
            <p className="text-white/70 mb-6">
              Gracias por registrarte. Pronto recibirás información sobre las mejores propiedades y alertas de bajadas de precio.
            </p>
            <Button 
              onClick={() => navigate("/")}
              className="bg-[#FFE600] text-[#2E3376] hover:bg-[#FFE600]/90"
            >
              <Home className="h-4 w-4 mr-2" />
              Ir al Inicio
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Invalid invitation code - redirect to register without code
  if (invitationCode && !isValidating && validation && !validation.valid) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#2E3376] via-[#1a1f4e] to-[#0f1235] flex items-center justify-center p-4">
        <Card className="w-full max-w-md bg-white/10 backdrop-blur-lg border-white/20 text-white">
          <CardContent className="pt-8 pb-8 text-center">
            <div className="w-20 h-20 bg-yellow-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <span className="text-4xl">😊</span>
            </div>
            <h2 className="text-2xl font-bold mb-2">¡Bienvenido!</h2>
            <p className="text-white/70 mb-4">Esta invitación ya no está activa, pero aún puedes registrarte para recibir las mejores ofertas inmobiliarias.</p>
            <div className="flex flex-col gap-3">
              <Button 
                onClick={() => navigate("/register")}
                className="bg-[#FFE600] text-[#2E3376] hover:bg-[#FFE600]/90"
              >
                <ArrowRight className="h-4 w-4 mr-2" />
                Registrarme ahora
              </Button>
              <Button 
                variant="outline"
                onClick={() => navigate("/")}
                className="border-white/30 text-white hover:bg-white/10"
              >
                <Home className="h-4 w-4 mr-2" />
                Ir al Inicio
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#2E3376] via-[#1a1f4e] to-[#0f1235]">
      {/* Header */}
      <div className="container py-6">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate("/")}>
          <img src="/logo.svg" alt="Botta Propiedades" className="h-12 w-auto" />
        </div>
      </div>

      <div className="container pb-16">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-start">
          {/* Left side - Benefits */}
          <div className="text-white">
            <div className="mb-8">
              <div className="inline-flex items-center gap-2 bg-[#FFE600]/20 text-[#FFE600] px-4 py-2 rounded-full text-sm font-medium mb-4">
                <Sparkles className="h-4 w-4" />
                Registro Exclusivo
              </div>
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4">
                Únete a Botta Propiedades
              </h1>
              <p className="text-lg text-white/70">
                Regístrate y accede a beneficios exclusivos para encontrar tu próximo hogar.
              </p>
            </div>

            {/* Benefits cards */}
            <div className="space-y-4">
              {benefits.map((benefit, index) => (
                <div 
                  key={index}
                  className={`
                    p-4 rounded-xl transition-all duration-300
                    ${benefit.highlight 
                      ? 'bg-gradient-to-r from-[#FFE600]/20 to-[#FFE600]/5 border border-[#FFE600]/30' 
                      : 'bg-white/5 border border-white/10 hover:bg-white/10'
                    }
                  `}
                >
                  <div className="flex gap-4">
                    <div className={`
                      w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0
                      ${benefit.highlight ? 'bg-[#FFE600] text-[#2E3376]' : 'bg-white/10 text-white'}
                    `}>
                      <benefit.icon className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className={`font-semibold mb-1 flex items-center gap-2 ${benefit.highlight ? 'text-[#FFE600]' : 'text-white'}`}>
                        {benefit.title}
                        {benefit.highlight && (
                          <span className="bg-[#FFE600] text-[#2E3376] text-xs px-2 py-0.5 rounded-full font-bold">
                            DESTACADO
                          </span>
                        )}
                      </h3>
                      <p className="text-sm text-white/60">{benefit.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Price drop highlight */}
            <div className="mt-8 p-6 bg-gradient-to-r from-green-500/20 to-green-500/5 border border-green-500/30 rounded-xl">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <BadgePercent className="h-7 w-7 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-green-400 mb-2">
                    ¿Sabías que...?
                  </h3>
                  <p className="text-white/80 text-sm">
                    Los usuarios registrados que activan las alertas de precio son los primeros en enterarse cuando una propiedad baja de precio. 
                    <span className="text-green-400 font-semibold"> En promedio, las propiedades con descuento se venden 3 veces más rápido.</span>
                  </p>
                </div>
              </div>
            </div>

            {/* Testimonial */}
            <div className="mt-6 p-4 bg-white/5 border border-white/10 rounded-xl">
              <div className="flex items-center gap-1 mb-2">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-[#FFE600] text-[#FFE600]" />
                ))}
              </div>
              <p className="text-white/80 text-sm italic mb-2">
                "Gracias a las alertas de bajada de precio pude comprar mi apartamento con un 15% de descuento. ¡Excelente servicio!"
              </p>
              <p className="text-white/50 text-xs">— María G., Montevideo</p>
            </div>
          </div>

          {/* Right side - Form */}
          <div className="lg:sticky lg:top-8">
            <Card className="bg-white shadow-2xl border-0">
              <CardHeader className="text-center pb-2">
                <CardTitle className="text-2xl text-[#2E3376]">Crear Cuenta</CardTitle>
                <CardDescription>
                  Completa tus datos para comenzar a recibir beneficios
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="firstName">Nombre *</Label>
                      <Input
                        id="firstName"
                        name="firstName"
                        placeholder="Juan"
                        value={formData.firstName}
                        onChange={handleChange}
                        required
                        className="border-gray-300 focus:border-[#2E3376] focus:ring-[#2E3376]"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lastName">Apellido *</Label>
                      <Input
                        id="lastName"
                        name="lastName"
                        placeholder="Pérez"
                        value={formData.lastName}
                        onChange={handleChange}
                        required
                        className="border-gray-300 focus:border-[#2E3376] focus:ring-[#2E3376]"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone">Celular *</Label>
                    <Input
                      id="phone"
                      name="phone"
                      type="tel"
                      placeholder="099 123 456"
                      value={formData.phone}
                      onChange={handleChange}
                      required
                      className="border-gray-300 focus:border-[#2E3376] focus:ring-[#2E3376]"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email *</Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      placeholder="juan@ejemplo.com"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      className="border-gray-300 focus:border-[#2E3376] focus:ring-[#2E3376]"
                    />
                  </div>

                  <Button
                    type="submit"
                    className="w-full bg-[#2E3376] hover:bg-[#2E3376]/90 text-white py-6 text-lg"
                    disabled={isSubmitting || isValidating}
                  >
                    {isSubmitting ? (
                      <>
                        <span className="animate-spin mr-2">⏳</span>
                        Registrando...
                      </>
                    ) : (
                      <>
                        Registrarme
                        <ArrowRight className="ml-2 h-5 w-5" />
                      </>
                    )}
                  </Button>

                  <p className="text-xs text-gray-500 text-center mt-4">
                    Al registrarte, aceptas recibir comunicaciones de Botta Propiedades sobre propiedades y ofertas.
                  </p>
                </form>

                {/* Quick benefits reminder */}
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <p className="text-sm text-gray-600 font-medium mb-3">Al registrarte obtendrás:</p>
                  <ul className="space-y-2">
                    <li className="flex items-center gap-2 text-sm text-gray-600">
                      <CheckCircle2 className="h-4 w-4 text-green-500" />
                      Alertas de bajada de precio
                    </li>
                    <li className="flex items-center gap-2 text-sm text-gray-600">
                      <CheckCircle2 className="h-4 w-4 text-green-500" />
                      Lista de favoritos sincronizada
                    </li>
                    <li className="flex items-center gap-2 text-sm text-gray-600">
                      <CheckCircle2 className="h-4 w-4 text-green-500" />
                      Notificaciones de nuevas propiedades
                    </li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
