import { Link } from "wouter";
import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { PropertyCard } from "@/components/PropertyCard";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Testimonials } from "@/components/Testimonials";
import { RecentlyViewed } from "@/components/RecentlyViewed";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import {
  Building2,
  Search,
  Heart,
  Bell,
  MapPin,
  ArrowRight,
  UserPlus,
  Target,
  Eye,
  Handshake,
  Award,
  Shield,
  TrendingUp,
  Users,
  CheckCircle,
} from "lucide-react";
import { PropertyTypeButtons } from "@/components/PropertyTypeButtons";

export default function Home() {
  const { isAuthenticated } = useAuth();
  const [visibleCount, setVisibleCount] = useState(6);
  const { data: featuredProperties = [], isLoading } =
    trpc.properties.getFeatured.useQuery({ limit: visibleCount });
  
  // Get user count for marketing (only when not authenticated)
  const { data: userCount } = trpc.users.count.useQuery(undefined, {
    enabled: !isAuthenticated,
  });
  
  const handleLoadMore = () => {
    setVisibleCount(prev => prev + 6);
  };

  const features = [
    {
      icon: Search,
      title: "Búsqueda Avanzada",
      description:
        "Encuentra tu propiedad ideal con filtros por precio, ubicación, tipo y más.",
    },
    {
      icon: Heart,
      title: "Favoritos",
      description:
        "Guarda las propiedades que te interesan y accede a ellas fácilmente.",
    },
    {
      icon: Bell,
      title: "Alertas de Precio",
      description:
        "Recibe notificaciones cuando cambien los precios de tus propiedades favoritas.",
    },
    {
      icon: MapPin,
      title: "Mapas Interactivos",
      description:
        "Explora propiedades en el mapa y encuentra las mejores ubicaciones.",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      {/* Property Types - Botones circulares con imágenes */}
      <section className="py-8 md:py-10 bg-gradient-to-b from-[#2E3376] to-[#1a1f4a]">
        <div className="container">
          <div className="text-center mb-6">
            <h2 className="text-lg md:text-xl font-semibold text-white mb-2">¿Qué tipo de propiedad buscas?</h2>
            <p className="text-white/70 text-sm">Selecciona una categoría para explorar</p>
          </div>
          <PropertyTypeButtons asLinks={true} />
        </div>
      </section>

      {/* Hero Section */}
      <section className="hero-gradient py-12 lg:py-20">
        <div className="container">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold tracking-tight text-white">
              Descubre las mejores{" "}
              <span className="text-[#FFE600] underline decoration-2">propiedades</span> en las mejores{" "}
              <span className="text-[#FFE600] underline decoration-2">ubicaciones</span>.
            </h1>
            <p className="text-xl md:text-2xl lg:text-3xl text-[#FFE600] font-semibold max-w-2xl mx-auto">
              Tu próximo hogar te está esperando.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4 flex-wrap">
              <Link href="/properties?status=venta">
                <Button size="lg" className="gap-2 w-full sm:w-auto bg-[#2E3376] hover:bg-[#FFE600] hover:text-[#2E3376] text-white font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg">
                  PROPIEDADES EN VENTA
                </Button>
              </Link>
              <Link href="/properties?status=alquiler">
                <Button size="lg" className="gap-2 w-full sm:w-auto bg-[#2E3376] hover:bg-[#FFE600] hover:text-[#2E3376] text-white font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg">
                  PROPIEDADES EN ALQUILER
                </Button>
              </Link>
              <Link href="/properties?status=proyecto">
                <Button size="lg" className="gap-2 w-full sm:w-auto bg-[#2E3376] hover:bg-[#FFE600] hover:text-[#2E3376] text-white font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg">
                  PROYECTOS INMOBILIARIOS
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section - Registro de usuario (solo si no está autenticado) */}
      {!isAuthenticated && (
        <section className="py-12 lg:py-20 bg-[#2E3376] text-white">
          <div className="container">
            <div className="max-w-5xl mx-auto">
              <div className="grid lg:grid-cols-2 gap-10 items-center">
                {/* Columna izquierda - Texto y ventajas */}
                <div className="space-y-6 text-center lg:text-left animate-in fade-in slide-in-from-left-8 duration-700">
                  <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 rounded-full text-sm font-medium">
                    <UserPlus className="h-4 w-4" />
                    ¡Es gratis y rápido!
                  </div>
                  <h2 className="text-3xl lg:text-4xl font-bold leading-tight">
                    Crea tu cuenta y descubre todas las ventajas
                  </h2>
                  <p className="text-lg text-white/80">
                    Únete a miles de usuarios que ya encontraron su propiedad ideal con Botta Propiedades
                  </p>
                  
                  {/* Lista de ventajas */}
                  <div className="space-y-4 pt-2">
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-[#FFE600] rounded-lg shrink-0">
                        <Heart className="h-5 w-5 text-[#2E3376]" />
                      </div>
                      <div className="text-left">
                        <h3 className="font-semibold">Guarda tus favoritos</h3>
                        <p className="text-sm text-white/70">Marca las propiedades que te gustan y accédelas cuando quieras</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-[#FFE600] rounded-lg shrink-0">
                        <Bell className="h-5 w-5 text-[#2E3376]" />
                      </div>
                      <div className="text-left">
                        <h3 className="font-semibold">Recibe alertas de precio</h3>
                        <p className="text-sm text-white/70">Te avisamos cuando baje el precio de tus propiedades favoritas</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-[#FFE600] rounded-lg shrink-0">
                        <Eye className="h-5 w-5 text-[#2E3376]" />
                      </div>
                      <div className="text-left">
                        <h3 className="font-semibold">Historial de visitas</h3>
                        <p className="text-sm text-white/70">Revisa las propiedades que ya visitaste sin perder ninguna</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-[#FFE600] rounded-lg shrink-0">
                        <Search className="h-5 w-5 text-[#2E3376]" />
                      </div>
                      <div className="text-left">
                        <h3 className="font-semibold">Búsquedas guardadas</h3>
                        <p className="text-sm text-white/70">Guarda tus filtros y encuentra propiedades más rápido</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Columna derecha - Card de registro */}
                <div className="bg-white rounded-2xl p-8 shadow-2xl animate-in slide-in-from-right-8 duration-700">
                  <div className="space-y-5">
                    <div className="text-center space-y-2">
                      <h3 className="text-2xl font-bold text-[#2E3376]">Crear Cuenta</h3>
                      <p className="text-gray-600">Elige tu método de registro preferido</p>
                    </div>
                    
                    {/* Botones de proveedores */}
                    <div className="space-y-3">
                      {/* Botón de Google */}
                      <a href={getLoginUrl()} className="block">
                        <Button
                          size="lg"
                          className="w-full gap-3 bg-white border-2 border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-gray-300 font-medium transition-all duration-300 h-12 text-sm"
                        >
                          <svg className="h-5 w-5" viewBox="0 0 24 24">
                            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                          </svg>
                          Continuar con Google
                        </Button>
                      </a>

                      {/* Botón de Microsoft */}
                      <a href={getLoginUrl()} className="block">
                        <Button
                          size="lg"
                          className="w-full gap-3 bg-white border-2 border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-gray-300 font-medium transition-all duration-300 h-12 text-sm"
                        >
                          <svg className="h-5 w-5" viewBox="0 0 24 24">
                            <path fill="#F25022" d="M1 1h10v10H1z"/>
                            <path fill="#00A4EF" d="M1 13h10v10H1z"/>
                            <path fill="#7FBA00" d="M13 1h10v10H13z"/>
                            <path fill="#FFB900" d="M13 13h10v10H13z"/>
                          </svg>
                          Continuar con Microsoft
                        </Button>
                      </a>

                      {/* Botón de Apple */}
                      <a href={getLoginUrl()} className="block">
                        <Button
                          size="lg"
                          className="w-full gap-3 bg-black border-2 border-black text-white hover:bg-gray-900 font-medium transition-all duration-300 h-12 text-sm"
                        >
                          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
                          </svg>
                          Continuar con Apple
                        </Button>
                      </a>
                    </div>

                    <div className="relative">
                      <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-gray-200"></div>
                      </div>
                      <div className="relative flex justify-center text-sm">
                        <span className="px-4 bg-white text-gray-500">o</span>
                      </div>
                    </div>

                    {/* Botón principal */}
                    <a href={getLoginUrl()} className="block">
                      <Button
                        size="lg"
                        className="w-full gap-2 bg-[#2E3376] hover:bg-[#1e2255] text-white font-semibold transition-all duration-300 h-12 text-sm"
                      >
                        <UserPlus className="h-5 w-5" />
                        Crear Cuenta
                      </Button>
                    </a>

                    <p className="text-center text-xs text-gray-500">
                      Al registrarte, aceptas nuestros{" "}
                      <Link href="/terms" className="text-[#2E3376] hover:underline">Términos y Condiciones</Link>
                      {" "}y{" "}
                      <Link href="/privacy" className="text-[#2E3376] hover:underline">Política de Privacidad</Link>
                    </p>

                    {/* Indicadores de confianza */}
                    <div className="flex items-center justify-center gap-4 pt-2 text-gray-500">
                      <div className="flex items-center gap-1 text-xs">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        <span>100% Gratis</span>
                      </div>
                      <div className="flex items-center gap-1 text-xs">
                        <Shield className="h-4 w-4 text-green-500" />
                        <span>Datos seguros</span>
                      </div>
                      <div className="flex items-center gap-1 text-xs">
                        <Users className="h-4 w-4 text-green-500" />
                        <span>{userCount ? `+${userCount.toLocaleString()}` : '+5000'} usuarios</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Featured Properties */}
      <section className="py-16 lg:py-24">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-[#2E3376] mb-3">Propiedades Destacadas</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Descubre las mejores opciones seleccionadas especialmente para ti
            </p>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[...Array(3)].map((_, i) => (
                <div
                  key={i}
                  className="bg-white rounded-xl shadow-lg overflow-hidden animate-pulse"
                >
                  <div className="aspect-[4/3] bg-gray-200" />
                  <div className="p-6 space-y-3">
                    <div className="h-6 bg-gray-200 rounded w-3/4" />
                    <div className="h-4 bg-gray-200 rounded w-1/2" />
                    <div className="h-4 bg-gray-200 rounded w-full" />
                    <div className="h-4 bg-gray-200 rounded w-2/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : featuredProperties.length > 0 ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {featuredProperties.map((property) => (
                  <Link key={property.id} href={`/properties/${property.id}`}>
                    <div className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 cursor-pointer group">
                      {/* Image */}
                      <div className="relative aspect-[4/3] overflow-hidden">
                        {property.images && property.images.length > 0 ? (
                          <img
                            src={property.images[0]}
                            alt={property.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center">
                            <Building2 className="h-16 w-16 text-gray-400" />
                          </div>
                        )}
                        {/* Status Badge */}
                        <div className="absolute top-4 left-4">
                          <span className="px-3 py-1 bg-[#2E3376] text-white text-sm font-semibold rounded-full capitalize">
                            {property.status?.replace("_", " ") || "Disponible"}
                          </span>
                        </div>
                        {/* Price Badge */}
                        <div className="absolute bottom-4 right-4">
                          <span className="px-4 py-2 bg-[#FFE600] text-[#2E3376] text-lg font-bold rounded-lg shadow-md">
                            {property.currency || "USD"} {property.price?.toLocaleString()}
                          </span>
                        </div>
                      </div>
                      {/* Content */}
                      <div className="p-6">
                        <h3 className="text-xl font-bold text-[#2E3376] mb-2 line-clamp-1 group-hover:text-[#1e2255] transition-colors">
                          {property.title}
                        </h3>
                        <div className="flex items-center text-gray-500 mb-3">
                          <MapPin className="h-4 w-4 mr-1 flex-shrink-0" />
                          <span className="text-sm line-clamp-1">{property.city}, {property.address}</span>
                        </div>
                        <p className="text-gray-600 text-sm line-clamp-2 mb-4">
                          {property.description}
                        </p>
                        {/* Property Details */}
                        <div className="flex items-center justify-between text-sm text-gray-500 pt-4 border-t border-gray-100">
                          {property.bedrooms && (
                            <div className="flex items-center gap-1">
                              <span className="font-semibold text-[#2E3376]">{property.bedrooms}</span>
                              <span>Dorm.</span>
                            </div>
                          )}
                          {property.bathrooms && (
                            <div className="flex items-center gap-1">
                              <span className="font-semibold text-[#2E3376]">{property.bathrooms}</span>
                              <span>Baños</span>
                            </div>
                          )}
                          {property.area && (
                            <div className="flex items-center gap-1">
                              <span className="font-semibold text-[#2E3376]">{property.area}</span>
                              <span>m²</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
              <div className="text-center mt-10 flex flex-col sm:flex-row gap-4 justify-center items-center">
                {featuredProperties.length >= visibleCount && (
                  <Button 
                    size="lg" 
                    variant="outline"
                    onClick={handleLoadMore}
                    className="gap-2 border-[#2E3376] text-[#2E3376] hover:bg-[#2E3376] hover:text-white font-semibold transition-all duration-300 hover:scale-105 px-8"
                  >
                    Ver más Destacadas
                  </Button>
                )}
                <Link href="/properties">
                  <Button size="lg" className="gap-2 bg-[#2E3376] hover:bg-[#FFE600] hover:text-[#2E3376] text-white font-semibold transition-all duration-300 hover:scale-105 px-8">
                    Ver todas las Propiedades
                    <ArrowRight className="h-5 w-5" />
                  </Button>
                </Link>
              </div>
            </>
          ) : (
            <div className="text-center py-16 bg-white rounded-xl shadow-lg">
              <Building2 className="h-16 w-16 mx-auto text-gray-300 mb-4" />
              <h3 className="text-xl font-semibold text-[#2E3376] mb-2">
                No hay propiedades destacadas
              </h3>
              <p className="text-muted-foreground mb-6">
                Explora todas nuestras propiedades disponibles
              </p>
              <Link href="/properties">
                <Button className="bg-[#2E3376] hover:bg-[#FFE600] hover:text-[#2E3376]">Ver propiedades</Button>
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Recently Viewed */}
      <RecentlyViewed limit={4} className="bg-gray-50" />

      {/* Features */}
      <section className="py-16 lg:py-24 bg-muted/50">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold">¿Por qué elegirnos?</h2>
            <p className="text-muted-foreground mt-2 max-w-2xl mx-auto">
              Ofrecemos las mejores herramientas para encontrar tu propiedad
              ideal
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="text-center p-6 rounded-lg bg-background shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 text-primary mb-4">
                  <feature.icon className="h-6 w-6" />
                </div>
                <h3 className="font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About Section - Nuestra Historia */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="container">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Texto */}
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-[#FFE600] rounded-full text-sm font-medium text-[#2E3376]">
                <Building2 className="h-4 w-4" />
                Nuestra Historia
              </div>
              <h2 className="text-3xl lg:text-4xl font-bold text-[#2E3376]">
                Una trayectoria de éxito y confianza
              </h2>
              <div className="space-y-4 text-muted-foreground">
                <p>
                  <strong className="text-foreground">Botta Propiedades</strong> nació en 1999 con una visión clara: transformar la experiencia de comprar, vender o alquilar propiedades en Uruguay. Fundada por Guillermo Botta, nuestra empresa comenzó como una pequeña oficina en Montevideo con el compromiso de ofrecer un servicio personalizado y profesional.
                </p>
                <p>
                  A lo largo de más de 25 años, hemos crecido hasta convertirnos en una de las inmobiliarias más reconocidas del país. Hemos acompañado a miles de familias en uno de los momentos más importantes de sus vidas: encontrar su hogar ideal.
                </p>
                <p>
                  Hoy, con un equipo de profesionales altamente capacitados y una cartera de propiedades que abarca todo el territorio nacional, seguimos fieles a nuestros valores fundacionales: honestidad, compromiso y excelencia en el servicio.
                </p>
              </div>
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-[#2E3376] text-white rounded-lg font-semibold">
                <Award className="h-5 w-5" />
                25+ años de experiencia
              </div>
            </div>
            {/* Imagen placeholder */}
            <div className="relative">
              <div className="aspect-[4/3] rounded-2xl bg-gradient-to-br from-[#2E3376] to-[#4A54A8] flex items-center justify-center overflow-hidden">
                <div className="text-center text-white p-8">
                  <Building2 className="h-24 w-24 mx-auto mb-4 opacity-50" />
                  <p className="text-lg font-medium opacity-75">Desde 1999</p>
                </div>
              </div>
              {/* Stats overlay */}
              <div className="absolute -bottom-6 left-6 right-6 bg-white rounded-xl shadow-lg p-6">
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div>
                    <p className="text-2xl font-bold text-[#2E3376]">1500+</p>
                    <p className="text-sm text-muted-foreground">Propiedades vendidas</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-[#2E3376]">98%</p>
                    <p className="text-sm text-muted-foreground">Clientes satisfechos</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Misión y Visión */}
      <section className="py-16 lg:py-24 bg-[#F5F5F5]">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-[#2E3376]">Nuestra Misión y Visión</h2>
            <p className="text-muted-foreground mt-2 max-w-2xl mx-auto">
              Los pilares que guían cada decisión y acción en Botta Propiedades
            </p>
          </div>
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <div className="bg-white rounded-2xl p-8 shadow-md">
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-[#FFE600] text-[#2E3376] mb-6">
                <Target className="h-7 w-7" />
              </div>
              <h3 className="text-xl font-bold mb-4 text-[#2E3376]">Nuestra Misión</h3>
              <p className="text-muted-foreground leading-relaxed">
                Brindar un servicio inmobiliario integral, profesional y personalizado, acompañando a nuestros clientes en cada etapa del proceso de compra, venta o alquiler de propiedades. Nos comprometemos a superar expectativas, ofreciendo soluciones adaptadas a las necesidades de cada persona y familia.
              </p>
            </div>
            <div className="bg-white rounded-2xl p-8 shadow-md">
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-[#FFE600] text-[#2E3376] mb-6">
                <Eye className="h-7 w-7" />
              </div>
              <h3 className="text-xl font-bold mb-4 text-[#2E3376]">Nuestra Visión</h3>
              <p className="text-muted-foreground leading-relaxed">
                Ser la inmobiliaria líder en Uruguay, reconocida por la calidad de nuestro servicio, la innovación tecnológica y el compromiso con nuestros clientes. Aspiramos a ser el referente del sector, construyendo relaciones duraderas basadas en la confianza y los resultados.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Nuestros Valores */}
      <section className="py-16 lg:py-24 bg-muted/30">
        <div className="container">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-[#FFE600] rounded-full text-sm font-medium text-[#2E3376] mb-4">
              Lo que nos define
            </div>
            <h2 className="text-3xl lg:text-4xl font-bold text-[#2E3376]">Nuestros Valores</h2>
            <p className="text-muted-foreground mt-2 max-w-2xl mx-auto">
              Los principios que guían nuestro trabajo diario y nos distinguen en el mercado
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow text-center">
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-[#2E3376]/10 text-[#2E3376] mb-4">
                <Handshake className="h-7 w-7" />
              </div>
              <h3 className="font-bold text-lg mb-2 text-[#2E3376]">Compromiso</h3>
              <p className="text-sm text-muted-foreground">
                Nos comprometemos con cada cliente como si fuera único, porque lo es.
              </p>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow text-center">
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-[#2E3376]/10 text-[#2E3376] mb-4">
                <Award className="h-7 w-7" />
              </div>
              <h3 className="font-bold text-lg mb-2 text-[#2E3376]">Excelencia</h3>
              <p className="text-sm text-muted-foreground">
                Buscamos la excelencia en cada transacción y servicio que brindamos.
              </p>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow text-center">
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-[#2E3376]/10 text-[#2E3376] mb-4">
                <Shield className="h-7 w-7" />
              </div>
              <h3 className="font-bold text-lg mb-2 text-[#2E3376]">Confianza</h3>
              <p className="text-sm text-muted-foreground">
                Construimos relaciones basadas en la transparencia y la honestidad.
              </p>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow text-center">
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-[#2E3376]/10 text-[#2E3376] mb-4">
                <TrendingUp className="h-7 w-7" />
              </div>
              <h3 className="font-bold text-lg mb-2 text-[#2E3376]">Resultados</h3>
              <p className="text-sm text-muted-foreground">
                Nos enfocamos en lograr los mejores resultados para nuestros clientes.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Nuestro Equipo */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="container">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-[#FFE600] rounded-full text-sm font-medium text-[#2E3376] mb-4">
              <Users className="h-4 w-4" />
              Conoce al equipo
            </div>
            <h2 className="text-3xl lg:text-4xl font-bold text-[#2E3376]">Nuestro Equipo</h2>
            <p className="text-muted-foreground mt-2 max-w-2xl mx-auto">
              Profesionales apasionados y comprometidos con tu éxito inmobiliario
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                name: "Guillermo Botta",
                role: "Director General",
                description: "Fundador de Botta Propiedades con más de 25 años de experiencia en el mercado inmobiliario uruguayo.",
              },
              {
                name: "María González",
                role: "Gerente Comercial",
                description: "Experta en ventas y negociación inmobiliaria. Lidera el equipo comercial con un enfoque centrado en el cliente.",
              },
              {
                name: "Carlos Rodríguez",
                role: "Asesor Senior",
                description: "Especialista en propiedades residenciales y comerciales. Conocimiento profundo del mercado de Montevideo.",
              },
              {
                name: "Ana Martínez",
                role: "Asesora de Alquileres",
                description: "Dedicada al mercado de alquileres residenciales y temporales. Experta en gestión de propiedades.",
              },
            ].map((member, index) => (
              <div key={index} className="text-center">
                <div className="w-32 h-32 mx-auto mb-4 rounded-full bg-gradient-to-br from-[#2E3376] to-[#4A54A8] flex items-center justify-center">
                  <span className="text-3xl font-bold text-white">
                    {member.name.split(' ').map(n => n[0]).join('')}
                  </span>
                </div>
                <h3 className="font-bold text-lg text-[#2E3376]">{member.name}</h3>
                <p className="text-sm text-[#FFE600] font-medium mb-2">{member.role}</p>
                <p className="text-sm text-muted-foreground">{member.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA Section */}
      <section className="py-16 lg:py-24 bg-primary text-primary-foreground">
        <div className="container">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <h2 className="text-3xl lg:text-4xl font-bold">
              Explora todas nuestras propiedades
            </h2>
            <p className="text-lg opacity-90">
              Encuentra la propiedad perfecta que se adapte a tus necesidades y presupuesto.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <Link href="/properties">
                <Button
                  size="lg"
                  variant="secondary"
                  className="gap-2 w-full sm:w-auto bg-white text-[#2E3376] hover:bg-gray-100"
                  asChild
                >
                  <span>
                    <Search className="h-5 w-5" />
                    Explorar Propiedades
                  </span>
                </Button>
              </Link>
              <Link href="/map">
                <Button
                  size="lg"
                  variant="outline"
                  className="gap-2 w-full sm:w-auto border-white text-white hover:bg-white hover:text-[#2E3376]"
                  asChild
                >
                  <span>
                    <MapPin className="h-5 w-5" />
                    Ver en Mapa
                  </span>
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonios */}
      <Testimonials />

      <Footer />
    </div>
  );
}
