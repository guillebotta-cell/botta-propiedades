import { Link } from "wouter";
import { 
  MapPin, 
  Phone, 
  Mail, 
  Clock,
  Facebook,
  Instagram,
  Linkedin,
} from "lucide-react";

// Icono de WhatsApp personalizado
function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg 
      className={className} 
      viewBox="0 0 24 24" 
      fill="currentColor"
    >
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
    </svg>
  );
}

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#2E3376] text-white">
      {/* Contenido principal del footer */}
      <div className="container py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Columna 1: Logo y descripción */}
          <div className="space-y-4">
            <Link href="/" className="inline-block">
              <img 
                src="/logo-botta.png" 
                alt="Botta Propiedades" 
                className="h-16 w-auto brightness-0 invert"
              />
            </Link>
            <p className="text-gray-300 text-sm leading-relaxed">
              Tu socio de confianza en bienes raíces. Más de 20 años de experiencia 
              ayudando a familias a encontrar su hogar ideal en Uruguay.
            </p>
          </div>

          {/* Columna 2: Contacto */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-[#FFE600]">Contacto</h3>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-[#FFE600] flex-shrink-0 mt-0.5" />
                <span className="text-gray-300 text-sm">
                  Av. 18 de Julio 1234, Oficina 501<br />
                  Montevideo, Uruguay
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-[#FFE600] flex-shrink-0" />
                <a 
                  href="tel:+59897300128" 
                  className="text-gray-300 text-sm hover:text-[#FFE600] transition-colors"
                >
                  +598 97 300 128
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-[#FFE600] flex-shrink-0" />
                <a 
                  href="mailto:info@bottapropiedades.com.uy" 
                  className="text-gray-300 text-sm hover:text-[#FFE600] transition-colors"
                >
                  info@bottapropiedades.com.uy
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Clock className="h-5 w-5 text-[#FFE600] flex-shrink-0" />
                <span className="text-gray-300 text-sm">
                  Lun - Vie: 9:00 - 18:00<br />
                  Sáb: 9:00 - 13:00
                </span>
              </li>
            </ul>
          </div>

          {/* Columna 3: Enlaces rápidos */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-[#FFE600]">Enlaces Rápidos</h3>
            <ul className="space-y-2">
              <li>
                <Link 
                  href="/properties?status=venta" 
                  className="text-gray-300 text-sm hover:text-[#FFE600] transition-colors"
                >
                  Propiedades en Venta
                </Link>
              </li>
              <li>
                <Link 
                  href="/properties?status=alquiler" 
                  className="text-gray-300 text-sm hover:text-[#FFE600] transition-colors"
                >
                  Propiedades en Alquiler
                </Link>
              </li>
              <li>
                <Link 
                  href="/properties?status=alquiler_temporal" 
                  className="text-gray-300 text-sm hover:text-[#FFE600] transition-colors"
                >
                  Alquiler Temporal
                </Link>
              </li>
              <li>
                <Link 
                  href="/properties?status=proyecto" 
                  className="text-gray-300 text-sm hover:text-[#FFE600] transition-colors"
                >
                  Proyectos Inmobiliarios
                </Link>
              </li>
              <li>
                <Link 
                  href="/map" 
                  className="text-gray-300 text-sm hover:text-[#FFE600] transition-colors"
                >
                  Mapa de Propiedades
                </Link>
              </li>
              <li>
                <Link 
                  href="/about" 
                  className="text-gray-300 text-sm hover:text-[#FFE600] transition-colors"
                >
                  Sobre Nosotros
                </Link>
              </li>
            </ul>
          </div>

          {/* Columna 4: Redes sociales */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-[#FFE600]">Síguenos</h3>
            <p className="text-gray-300 text-sm">
              Mantente al día con las últimas propiedades y novedades del mercado inmobiliario.
            </p>
            <div className="flex items-center gap-4">
              <a 
                href="https://www.facebook.com/bottapropiedades" 
                target="_blank" 
                rel="noopener noreferrer"
                className="bg-white/10 hover:bg-[#FFE600] hover:text-[#2E3376] p-2.5 rounded-full transition-all duration-300"
                aria-label="Facebook"
              >
                <Facebook className="h-5 w-5" />
              </a>
              <a 
                href="https://www.instagram.com/bottapropiedades" 
                target="_blank" 
                rel="noopener noreferrer"
                className="bg-white/10 hover:bg-[#FFE600] hover:text-[#2E3376] p-2.5 rounded-full transition-all duration-300"
                aria-label="Instagram"
              >
                <Instagram className="h-5 w-5" />
              </a>
              <a 
                href="https://www.linkedin.com/company/bottapropiedades" 
                target="_blank" 
                rel="noopener noreferrer"
                className="bg-white/10 hover:bg-[#FFE600] hover:text-[#2E3376] p-2.5 rounded-full transition-all duration-300"
                aria-label="LinkedIn"
              >
                <Linkedin className="h-5 w-5" />
              </a>
              <a 
                href="https://wa.me/59897300128" 
                target="_blank" 
                rel="noopener noreferrer"
                className="bg-white/10 hover:bg-[#25D366] p-2.5 rounded-full transition-all duration-300"
                aria-label="WhatsApp"
              >
                <WhatsAppIcon className="h-5 w-5" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Barra inferior */}
      <div className="border-t border-white/10">
        <div className="container py-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-gray-400">
            <p>
              © {currentYear} Botta Propiedades. Todos los derechos reservados.
            </p>
            <div className="flex items-center gap-6">
              <Link 
                href="/privacy" 
                className="hover:text-[#FFE600] transition-colors"
              >
                Política de Privacidad
              </Link>
              <Link 
                href="/terms" 
                className="hover:text-[#FFE600] transition-colors"
              >
                Términos y Condiciones
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
