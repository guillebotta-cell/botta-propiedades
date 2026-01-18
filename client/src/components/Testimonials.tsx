import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star, Quote } from "lucide-react";

interface Testimonial {
  id: number;
  name: string;
  location: string;
  image?: string;
  rating: number;
  text: string;
  propertyType: string;
  date: string;
}

const testimonials: Testimonial[] = [
  {
    id: 1,
    name: "María Fernández",
    location: "Montevideo",
    rating: 5,
    text: "Excelente experiencia con Botta Propiedades. Encontramos nuestra casa ideal en Pocitos en tiempo récord. El equipo fue muy profesional y nos acompañó en todo el proceso de compra. ¡Altamente recomendados!",
    propertyType: "Compra de Casa",
    date: "Octubre 2025",
  },
  {
    id: 2,
    name: "Carlos Rodríguez",
    location: "Punta del Este",
    rating: 5,
    text: "Vendí mi apartamento en Punta del Este gracias a Botta Propiedades. La valoración fue justa y el proceso de venta fue muy rápido. Guillermo y su equipo son verdaderos profesionales del sector.",
    propertyType: "Venta de Apartamento",
    date: "Septiembre 2025",
  },
  {
    id: 3,
    name: "Ana Martínez",
    location: "Canelones",
    rating: 5,
    text: "Alquilamos una chacra preciosa para nuestra familia. El asesoramiento fue personalizado y nos mostraron opciones que se ajustaban perfectamente a nuestras necesidades. Muy agradecidos.",
    propertyType: "Alquiler de Chacra",
    date: "Noviembre 2025",
  },
  {
    id: 4,
    name: "Roberto González",
    location: "Montevideo",
    rating: 5,
    text: "Como inversor, he trabajado con varias inmobiliarias, pero Botta Propiedades destaca por su transparencia y conocimiento del mercado. Ya he cerrado tres operaciones con ellos.",
    propertyType: "Inversión Inmobiliaria",
    date: "Diciembre 2025",
  },
  {
    id: 5,
    name: "Laura Sánchez",
    location: "Maldonado",
    rating: 5,
    text: "Buscábamos un local comercial en una zona estratégica y el equipo de Botta nos encontró la ubicación perfecta. El proceso fue ágil y sin complicaciones. ¡Gracias por todo!",
    propertyType: "Alquiler Comercial",
    date: "Enero 2026",
  },
  {
    id: 6,
    name: "Diego Pérez",
    location: "Montevideo",
    rating: 5,
    text: "Primera vez comprando una propiedad y estaba muy nervioso. El equipo de Botta me explicó cada paso del proceso y me ayudó a conseguir la mejor financiación. Servicio excepcional.",
    propertyType: "Compra de Apartamento",
    date: "Enero 2026",
  },
];

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {[...Array(5)].map((_, i) => (
        <Star
          key={i}
          className={`h-4 w-4 ${
            i < rating ? "fill-amber-400 text-amber-400" : "text-gray-300"
          }`}
        />
      ))}
    </div>
  );
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function Testimonials() {
  return (
    <section className="py-16 sm:py-20 bg-gray-50">
      <div className="container">
        {/* Header */}
        <div className="text-center mb-12">
          <Badge variant="outline" className="mb-4 text-[#2E3376] border-[#2E3376]">
            <Quote className="h-3 w-3 mr-1" />
            Testimonios
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
            Lo que dicen nuestros <span className="text-[#2E3376]">clientes</span>
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Más de 1500 familias han confiado en nosotros para encontrar su hogar ideal. 
            Conoce sus experiencias trabajando con Botta Propiedades.
          </p>
        </div>

        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {testimonials.map((testimonial) => (
            <Card 
              key={testimonial.id} 
              className="bg-white border-0 shadow-md hover:shadow-lg transition-shadow duration-300"
            >
              <CardContent className="p-6">
                {/* Quote Icon */}
                <div className="mb-4">
                  <Quote className="h-8 w-8 text-[#FFE600] fill-[#FFE600]" />
                </div>

                {/* Testimonial Text */}
                <p className="text-gray-700 mb-6 leading-relaxed">
                  "{testimonial.text}"
                </p>

                {/* Rating */}
                <div className="mb-4">
                  <StarRating rating={testimonial.rating} />
                </div>

                {/* Author Info */}
                <div className="flex items-center gap-3 pt-4 border-t border-gray-100">
                  {/* Avatar */}
                  <div className="h-12 w-12 rounded-full bg-[#2E3376] flex items-center justify-center text-white font-semibold">
                    {getInitials(testimonial.name)}
                  </div>
                  
                  {/* Name and Details */}
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900">{testimonial.name}</h4>
                    <p className="text-sm text-gray-500">{testimonial.location}</p>
                  </div>
                </div>

                {/* Property Type Badge */}
                <div className="mt-4 flex items-center justify-between">
                  <Badge variant="secondary" className="bg-[#FFE600]/20 text-[#2E3376] hover:bg-[#FFE600]/30">
                    {testimonial.propertyType}
                  </Badge>
                  <span className="text-xs text-gray-400">{testimonial.date}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Stats Section */}
        <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="text-center p-6 bg-white rounded-xl shadow-sm">
            <div className="text-3xl sm:text-4xl font-bold text-[#2E3376] mb-2">98%</div>
            <p className="text-gray-600 text-sm">Clientes Satisfechos</p>
          </div>
          <div className="text-center p-6 bg-white rounded-xl shadow-sm">
            <div className="text-3xl sm:text-4xl font-bold text-[#2E3376] mb-2">1500+</div>
            <p className="text-gray-600 text-sm">Propiedades Vendidas</p>
          </div>
          <div className="text-center p-6 bg-white rounded-xl shadow-sm">
            <div className="text-3xl sm:text-4xl font-bold text-[#2E3376] mb-2">25+</div>
            <p className="text-gray-600 text-sm">Años de Experiencia</p>
          </div>
          <div className="text-center p-6 bg-white rounded-xl shadow-sm">
            <div className="text-3xl sm:text-4xl font-bold text-[#2E3376] mb-2">4.9</div>
            <p className="text-gray-600 text-sm">Calificación Promedio</p>
          </div>
        </div>

        {/* CTA */}
        <div className="mt-12 text-center">
          <p className="text-gray-600 mb-4">
            ¿Listo para ser nuestro próximo cliente satisfecho?
          </p>
          <a
            href="https://wa.me/59897300128"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#128C7E] text-white px-6 py-3 rounded-lg font-medium transition-colors"
          >
            <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
            </svg>
            Contáctanos por WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}
