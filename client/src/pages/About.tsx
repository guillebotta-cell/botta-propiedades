import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import {
  Building2,
  Target,
  Eye,
  Heart,
  Users,
  Award,
  Clock,
  MapPin,
  Phone,
  Mail,
  Linkedin,
  ArrowRight,
  CheckCircle2,
  Star,
} from "lucide-react";

// Datos del equipo
const teamMembers = [
  {
    name: "Guillermo Botta",
    role: "Director General",
    image: "/team/guillermo-botta.jpg",
    description: "Fundador de Botta Propiedades con más de 25 años de experiencia en el mercado inmobiliario uruguayo. Especialista en inversiones y desarrollos inmobiliarios.",
    linkedin: "https://www.linkedin.com/in/guillermobotta",
    email: "guillermo@bottapropiedades.com.uy",
    phone: "+598 97 300 128",
  },
  {
    name: "María González",
    role: "Gerente Comercial",
    image: "/team/maria-gonzalez.jpg",
    description: "Experta en ventas y negociación inmobiliaria. Lidera el equipo comercial con un enfoque centrado en el cliente y resultados excepcionales.",
    linkedin: "#",
    email: "maria@bottapropiedades.com.uy",
  },
  {
    name: "Carlos Rodríguez",
    role: "Asesor Senior",
    image: "/team/carlos-rodriguez.jpg",
    description: "Especialista en propiedades residenciales y comerciales. Conocimiento profundo del mercado de Montevideo y área metropolitana.",
    linkedin: "#",
    email: "carlos@bottapropiedades.com.uy",
  },
  {
    name: "Ana Martínez",
    role: "Asesora de Alquileres",
    image: "/team/ana-martinez.jpg",
    description: "Dedicada al mercado de alquileres residenciales y temporales. Experta en gestión de propiedades y atención personalizada.",
    linkedin: "#",
    email: "ana@bottapropiedades.com.uy",
  },
];

// Valores de la empresa
const values = [
  {
    icon: Heart,
    title: "Compromiso",
    description: "Nos comprometemos con cada cliente como si fuera único, porque lo es.",
  },
  {
    icon: Award,
    title: "Excelencia",
    description: "Buscamos la excelencia en cada transacción y servicio que brindamos.",
  },
  {
    icon: Users,
    title: "Confianza",
    description: "Construimos relaciones basadas en la transparencia y la honestidad.",
  },
  {
    icon: Target,
    title: "Resultados",
    description: "Nos enfocamos en lograr los mejores resultados para nuestros clientes.",
  },
];

// Estadísticas
const stats = [
  { value: "25+", label: "Años de experiencia" },
  { value: "1500+", label: "Propiedades vendidas" },
  { value: "98%", label: "Clientes satisfechos" },
  { value: "500+", label: "Propiedades en cartera" },
];

export default function About() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative bg-[#2E3376] text-white py-20 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-[#2E3376] via-[#3a4299] to-[#2E3376]" />
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 left-0 w-96 h-96 bg-[#FFE600] rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
            <div className="absolute bottom-0 right-0 w-96 h-96 bg-[#FFE600] rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />
          </div>
          
          <div className="container relative">
            <div className="max-w-3xl mx-auto text-center">
              <Badge className="bg-[#FFE600] text-[#2E3376] mb-4 text-sm font-semibold">
                Desde 1999
              </Badge>
              <h1 className="text-4xl md:text-5xl font-bold mb-6">
                Sobre <span className="text-[#FFE600]">Botta Propiedades</span>
              </h1>
              <p className="text-xl text-gray-200 leading-relaxed">
                Más de dos décadas ayudando a familias uruguayas a encontrar el hogar de sus sueños. 
                Somos tu socio de confianza en el mercado inmobiliario.
              </p>
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-12 bg-[#FFE600]">
          <div className="container">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {stats.map((stat, index) => (
                <div key={index} className="text-center">
                  <div className="text-4xl md:text-5xl font-bold text-[#2E3376]">{stat.value}</div>
                  <div className="text-sm md:text-base text-[#2E3376]/80 mt-1">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Historia Section */}
        <section className="py-16 md:py-24">
          <div className="container">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <Badge variant="outline" className="mb-4 border-[#2E3376] text-[#2E3376]">
                  <Clock className="h-3 w-3 mr-1" />
                  Nuestra Historia
                </Badge>
                <h2 className="text-3xl md:text-4xl font-bold text-[#2E3376] mb-6">
                  Una trayectoria de éxito y confianza
                </h2>
                <div className="space-y-4 text-muted-foreground leading-relaxed">
                  <p>
                    <strong className="text-foreground">Botta Propiedades</strong> nació en 1999 con una visión clara: 
                    transformar la experiencia de comprar, vender o alquilar propiedades en Uruguay. 
                    Fundada por Guillermo Botta, nuestra empresa comenzó como una pequeña oficina en 
                    Montevideo con el compromiso de ofrecer un servicio personalizado y profesional.
                  </p>
                  <p>
                    A lo largo de más de 25 años, hemos crecido hasta convertirnos en una de las 
                    inmobiliarias más reconocidas del país. Hemos acompañado a miles de familias 
                    en uno de los momentos más importantes de sus vidas: encontrar su hogar ideal.
                  </p>
                  <p>
                    Hoy, con un equipo de profesionales altamente capacitados y una cartera de 
                    propiedades que abarca todo el territorio nacional, seguimos fieles a nuestros 
                    valores fundacionales: honestidad, compromiso y excelencia en el servicio.
                  </p>
                </div>
              </div>
              <div className="relative">
                <div className="aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl">
                  <img
                    src="https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800&auto=format&fit=crop"
                    alt="Oficina Botta Propiedades"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="absolute -bottom-6 -left-6 bg-[#FFE600] rounded-xl p-4 shadow-lg">
                  <div className="flex items-center gap-3">
                    <div className="bg-[#2E3376] rounded-full p-2">
                      <Award className="h-6 w-6 text-[#FFE600]" />
                    </div>
                    <div>
                      <div className="font-bold text-[#2E3376]">25+ años</div>
                      <div className="text-sm text-[#2E3376]/70">de experiencia</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Misión y Visión */}
        <section className="py-16 md:py-24 bg-gray-50">
          <div className="container">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-[#2E3376] mb-4">
                Nuestra Misión y Visión
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Los pilares que guían cada decisión y acción en Botta Propiedades
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              {/* Misión */}
              <Card className="border-2 border-[#2E3376]/10 hover:border-[#2E3376]/30 transition-colors">
                <CardContent className="p-8">
                  <div className="bg-[#2E3376] rounded-full w-14 h-14 flex items-center justify-center mb-6">
                    <Target className="h-7 w-7 text-[#FFE600]" />
                  </div>
                  <h3 className="text-2xl font-bold text-[#2E3376] mb-4">Nuestra Misión</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    Brindar un servicio inmobiliario integral, profesional y personalizado, 
                    acompañando a nuestros clientes en cada etapa del proceso de compra, 
                    venta o alquiler de propiedades. Nos comprometemos a superar expectativas, 
                    ofreciendo soluciones adaptadas a las necesidades de cada persona y familia.
                  </p>
                </CardContent>
              </Card>

              {/* Visión */}
              <Card className="border-2 border-[#FFE600]/30 hover:border-[#FFE600]/60 transition-colors">
                <CardContent className="p-8">
                  <div className="bg-[#FFE600] rounded-full w-14 h-14 flex items-center justify-center mb-6">
                    <Eye className="h-7 w-7 text-[#2E3376]" />
                  </div>
                  <h3 className="text-2xl font-bold text-[#2E3376] mb-4">Nuestra Visión</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    Ser la inmobiliaria líder en Uruguay, reconocida por la calidad de nuestro 
                    servicio, la innovación tecnológica y el compromiso con nuestros clientes. 
                    Aspiramos a ser el referente del sector, construyendo relaciones duraderas 
                    basadas en la confianza y los resultados.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Valores */}
        <section className="py-16 md:py-24">
          <div className="container">
            <div className="text-center mb-12">
              <Badge variant="outline" className="mb-4 border-[#2E3376] text-[#2E3376]">
                <Star className="h-3 w-3 mr-1" />
                Lo que nos define
              </Badge>
              <h2 className="text-3xl md:text-4xl font-bold text-[#2E3376] mb-4">
                Nuestros Valores
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Los principios que guían nuestro trabajo diario y nos distinguen en el mercado
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {values.map((value, index) => (
                <Card key={index} className="text-center hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="bg-[#FFE600] rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                      <value.icon className="h-8 w-8 text-[#2E3376]" />
                    </div>
                    <h3 className="text-xl font-bold text-[#2E3376] mb-2">{value.title}</h3>
                    <p className="text-muted-foreground text-sm">{value.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Equipo */}
        <section className="py-16 md:py-24 bg-gray-50">
          <div className="container">
            <div className="text-center mb-12">
              <Badge variant="outline" className="mb-4 border-[#2E3376] text-[#2E3376]">
                <Users className="h-3 w-3 mr-1" />
                Conoce al equipo
              </Badge>
              <h2 className="text-3xl md:text-4xl font-bold text-[#2E3376] mb-4">
                Nuestro Equipo
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Profesionales apasionados y comprometidos con tu éxito inmobiliario
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {teamMembers.map((member, index) => (
                <Card key={index} className="overflow-hidden hover:shadow-xl transition-shadow group">
                  <div className="aspect-square relative overflow-hidden bg-gray-200">
                    <img
                      src={member.image}
                      alt={member.name}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(member.name)}&size=400&background=2E3376&color=FFE600&bold=true`;
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <CardContent className="p-5">
                    <h3 className="font-bold text-lg text-[#2E3376]">{member.name}</h3>
                    <Badge variant="secondary" className="mt-1 mb-3 bg-[#FFE600]/20 text-[#2E3376]">
                      {member.role}
                    </Badge>
                    <p className="text-sm text-muted-foreground line-clamp-3 mb-4">
                      {member.description}
                    </p>
                    <div className="flex items-center gap-2">
                      {member.linkedin && member.linkedin !== "#" && (
                        <a
                          href={member.linkedin}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 rounded-full bg-[#0077B5]/10 text-[#0077B5] hover:bg-[#0077B5] hover:text-white transition-colors"
                        >
                          <Linkedin className="h-4 w-4" />
                        </a>
                      )}
                      {member.email && (
                        <a
                          href={`mailto:${member.email}`}
                          className="p-2 rounded-full bg-[#2E3376]/10 text-[#2E3376] hover:bg-[#2E3376] hover:text-white transition-colors"
                        >
                          <Mail className="h-4 w-4" />
                        </a>
                      )}
                      {member.phone && (
                        <a
                          href={`tel:${member.phone}`}
                          className="p-2 rounded-full bg-green-500/10 text-green-600 hover:bg-green-500 hover:text-white transition-colors"
                        >
                          <Phone className="h-4 w-4" />
                        </a>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Por qué elegirnos */}
        <section className="py-16 md:py-24">
          <div className="container">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div className="order-2 md:order-1">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-4">
                    <div className="aspect-[3/4] rounded-2xl overflow-hidden">
                      <img
                        src="https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=400&auto=format&fit=crop"
                        alt="Propiedad moderna"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="aspect-square rounded-2xl overflow-hidden">
                      <img
                        src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=400&auto=format&fit=crop"
                        alt="Casa familiar"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                  <div className="space-y-4 pt-8">
                    <div className="aspect-square rounded-2xl overflow-hidden">
                      <img
                        src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=400&auto=format&fit=crop"
                        alt="Interior elegante"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="aspect-[3/4] rounded-2xl overflow-hidden">
                      <img
                        src="https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=400&auto=format&fit=crop"
                        alt="Propiedad de lujo"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="order-1 md:order-2">
                <Badge variant="outline" className="mb-4 border-[#2E3376] text-[#2E3376]">
                  <CheckCircle2 className="h-3 w-3 mr-1" />
                  ¿Por qué elegirnos?
                </Badge>
                <h2 className="text-3xl md:text-4xl font-bold text-[#2E3376] mb-6">
                  Tu mejor decisión inmobiliaria
                </h2>
                <div className="space-y-4">
                  {[
                    "Más de 25 años de experiencia en el mercado uruguayo",
                    "Equipo de profesionales altamente capacitados",
                    "Amplia cartera de propiedades en todo el país",
                    "Asesoramiento personalizado en cada etapa",
                    "Tecnología de vanguardia para una mejor experiencia",
                    "Transparencia y honestidad en cada transacción",
                  ].map((item, index) => (
                    <div key={index} className="flex items-start gap-3">
                      <CheckCircle2 className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                      <span className="text-muted-foreground">{item}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-8 flex flex-wrap gap-4">
                  <Link href="/properties">
                    <Button className="bg-[#2E3376] hover:bg-[#1e2255]">
                      Ver Propiedades
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                  <Link href="/map">
                    <Button variant="outline" className="border-[#2E3376] text-[#2E3376] hover:bg-[#2E3376] hover:text-white">
                      <MapPin className="mr-2 h-4 w-4" />
                      Ver en Mapa
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-16 md:py-24 bg-[#2E3376] text-white">
          <div className="container">
            <div className="max-w-3xl mx-auto text-center">
              <h2 className="text-3xl md:text-4xl font-bold mb-6">
                ¿Listo para encontrar tu <span className="text-[#FFE600]">hogar ideal</span>?
              </h2>
              <p className="text-xl text-gray-200 mb-8">
                Contáctanos hoy y descubre cómo podemos ayudarte a hacer realidad tus sueños inmobiliarios.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <a href="https://wa.me/59897300128?text=Buenas%2C%20quisiera%20que%20se%20contacten%20ya%20que%20necesito%20de%20vuestros%20servicios" target="_blank" rel="noopener noreferrer">
                  <Button size="lg" className="bg-[#25D366] hover:bg-[#20BA5C] text-white">
                    <Phone className="mr-2 h-5 w-5" />
                    Contactar por WhatsApp
                  </Button>
                </a>
                <a href="mailto:info@bottapropiedades.com.uy">
                  <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-[#2E3376]">
                    <Mail className="mr-2 h-5 w-5" />
                    Enviar Email
                  </Button>
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
