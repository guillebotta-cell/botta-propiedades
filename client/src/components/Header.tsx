import { Link, useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { getLoginUrl } from "@/const";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { NotificationBell } from "./NotificationBell";
import { SearchAutocomplete } from "./SearchAutocomplete";
import { ThemeToggle } from "./ThemeToggle";
import {
  Home,
  Building2,
  Heart,
  LogIn,
  LogOut,
  User,
  Settings,
  Menu,
  X,
  LayoutDashboard,
  Search,
  Phone,
  Plus,
  MapPin,
  Building,
  ChevronDown,
  DollarSign,
  Key,
  Calendar,
  Hammer,
  Star,
  Bookmark,
  Check,
  Navigation,
  Loader2,
  Users,
  SlidersHorizontal,
} from "lucide-react";
import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { useLocation as useWouterLocation } from "wouter";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
  SheetClose,
} from "@/components/ui/sheet";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";

export function Header() {
  const { user, isAuthenticated, logout } = useAuth();
  const [location] = useLocation();
  const [, navigate] = useWouterLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [saveSearchDialogOpen, setSaveSearchDialogOpen] = useState(false);
  const [searchName, setSearchName] = useState("");
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [tempFilters, setTempFilters] = useState({
    propertyType: '',
    status: '',
    minPrice: 0,
    maxPrice: 1000000,
  });

  // Mutation para guardar búsqueda favorita
  const saveSearchMutation = trpc.savedSearches.create.useMutation({
    onSuccess: () => {
      toast.success("Búsqueda guardada", {
        description: "Puedes acceder a ella desde tu perfil",
      });
      setSaveSearchDialogOpen(false);
      setSearchName("");
    },
    onError: (error) => {
      toast.error("Error al guardar", {
        description: error.message,
      });
    },
  });

  const isAdmin = user?.role === "admin";
  const isAgent = user?.role === "agent";
  const isTeamLeader = user?.role === "team_leader";
  const canCreateProperty = isAdmin || isAgent || isTeamLeader;
  const canViewTeamStats = isTeamLeader || isAdmin;

  // Función para obtener parámetros actuales de la URL
  const getUrlParams = () => {
    const searchParams = new URLSearchParams(location.split('?')[1] || '');
    return {
      propertyType: searchParams.get('propertyType'),
      status: searchParams.get('status'),
    };
  };

  // Función para construir URL combinando filtros
  const buildFilterUrl = (newParam: { propertyType?: string | null; status?: string | null }) => {
    const currentParams = getUrlParams();
    const params = new URLSearchParams();
    
    // Combinar parámetros existentes con nuevos
    const propertyType = newParam.propertyType !== undefined ? newParam.propertyType : currentParams.propertyType;
    const status = newParam.status !== undefined ? newParam.status : currentParams.status;
    
    if (propertyType) params.set('propertyType', propertyType);
    if (status) params.set('status', status);
    
    const queryString = params.toString();
    return queryString ? `/properties?${queryString}` : '/properties';
  };

  // Verificar si un filtro está activo
  const isPropertyTypeActive = (type: string | null) => {
    const { propertyType } = getUrlParams();
    if (type === null) return !propertyType;
    return propertyType === type;
  };

  const isStatusActive = (statusValue: string | null) => {
    const { status } = getUrlParams();
    if (statusValue === null) return !status;
    return status === statusValue;
  };

  // Función para obtener ubicación y navegar a propiedades cercanas
  const handleNearbySearch = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocalización no disponible", {
        description: "Tu navegador no soporta geolocalización",
      });
      return;
    }

    setIsGettingLocation(true);
    setLocationError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setIsGettingLocation(false);
        
        // Navegar a propiedades con filtro de ubicación (radio de 10km por defecto)
        const params = new URLSearchParams();
        params.set('latitude', latitude.toString());
        params.set('longitude', longitude.toString());
        params.set('radius', '10');
        params.set('sortBy', 'distance');
        params.set('sortOrder', 'asc');
        
        navigate(`/properties?${params.toString()}`);
        toast.success("Ubicación obtenida", {
          description: "Mostrando propiedades cercanas a ti",
        });
      },
      (error) => {
        setIsGettingLocation(false);
        let errorMessage = "No se pudo obtener tu ubicación";
        
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = "Permiso de ubicación denegado";
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = "Ubicación no disponible";
            break;
          case error.TIMEOUT:
            errorMessage = "Tiempo de espera agotado";
            break;
        }
        
        setLocationError(errorMessage);
        toast.error("Error de ubicación", {
          description: errorMessage,
        });
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000, // Cache de 5 minutos
      }
    );
  };

  // Hook para obtener el conteo de propiedades con los filtros actuales
  const urlParams = getUrlParams();
  const { data: propertiesCount, isLoading: isCountLoading } = trpc.properties.getCount.useQuery(
    {
      propertyType: urlParams.propertyType || undefined,
      status: urlParams.status || undefined,
    },
    {
      enabled: !!(urlParams.propertyType || urlParams.status),
    }
  );

  // Función para obtener el badge de rol
  const getRoleBadge = () => {
    if (isAdmin) {
      return (
        <Badge className="bg-[#2E3376] text-white text-[10px] px-1.5 py-0 h-4 font-medium">
          Admin
        </Badge>
      );
    }
    if (isTeamLeader) {
      return (
        <Badge className="bg-emerald-600 text-white text-[10px] px-1.5 py-0 h-4 font-medium">
          Team Leader
        </Badge>
      );
    }
    if (isAgent) {
      return (
        <Badge className="bg-amber-500 text-white text-[10px] px-1.5 py-0 h-4 font-medium">
          Agente
        </Badge>
      );
    }
    return null;
  };

  // Función para manejar la búsqueda
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/properties?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
      setMobileSearchOpen(false);
    }
  };

  // Detectar scroll para aplicar sombra dinámica
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    // Verificar estado inicial
    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Cerrar menú móvil al cambiar de ruta
  useEffect(() => {
    setMobileMenuOpen(false);
    setMobileSearchOpen(false);
  }, [location]);

  const navLinks = [
    { href: "/about", label: "Sobre Nosotros", icon: Building2 },
    { href: "/properties?status=venta", label: "Venta", icon: Building2 },
    { href: "/properties?status=alquiler", label: "Alquiler", icon: Building2 },
    { href: "/properties?status=alquiler_temporal", label: "Alquiler Temporal", icon: Building2 },
    { href: "/properties?status=proyecto", label: "Proyectos", icon: Building2 },
  ];

  // Enlace Sobre Nosotros separado para ubicarlo junto al logo
  const aboutLink = { href: "/about", label: "Sobre Nosotros", icon: User };

  const authLinks: { href: string; label: string; icon: typeof Building2 }[] = [];

  const adminLinks = isAdmin
    ? [{ href: "/admin", label: "Admin", icon: LayoutDashboard }]
    : [];

  const allLinks = [...navLinks, ...authLinks, ...adminLinks];

  const isActive = (href: string) => {
    if (href === "/") return location === "/";
    return location.startsWith(href);
  };

  // Estilos para botones sobre fondo amarillo
  const getNavButtonClasses = (active: boolean, buttonType: 'normal' | 'about' | 'properties' = 'normal') => {
    // Sobre Nosotros siempre tiene estilo activo (fondo azul oscuro)
    if (active || buttonType === 'about') {
      return "gap-1.5 text-base font-semibold bg-[#2E3376] text-white hover:bg-[#252a5f] rounded-md px-4 py-2";
    }
    // Propiedades tiene fondo azul más claro cuando está inactivo
    if (buttonType === 'properties') {
      return "gap-1.5 text-base font-semibold bg-[#4A54A8] text-white hover:bg-[#3d4691] rounded-md px-4 py-2";
    }
    // Estado normal: transparente con texto #2E3376, hover con fondo semi-transparente
    return "gap-1.5 text-base font-semibold bg-transparent text-[#2E3376] hover:bg-[#2E3376]/10 hover:text-[#2E3376] rounded-md px-4 py-2";
  };

  return (
    <header 
      className={`sticky top-0 z-50 w-full border-b border-yellow-500/30 bg-[#FFE600] transition-shadow duration-300 ${
        isScrolled 
          ? "shadow-lg shadow-yellow-900/20" 
          : "shadow-sm"
      }`}
    >
      {/* Desktop Header */}
      <div className="container hidden md:flex flex-col h-28">
        {/* Fila superior: Logo, Buscador centrado, Acciones */}
        <div className="flex items-center justify-between h-full relative">
          {/* Logo */}
          <div className="flex items-center gap-4 flex-shrink-0">
            <Link href="/" className="flex items-center group">
              <img 
                src="/logo-botta.png" 
                alt="Botta Propiedades" 
                className="h-[8rem] w-auto object-contain transition-all duration-300 ease-in-out group-hover:scale-105 group-hover:brightness-110 group-hover:drop-shadow-lg"
              />
            </Link>
          </div>

          {/* Search Bar - Desktop - Centrado absolutamente con autocompletado */}
          <div className="absolute left-1/2 transform -translate-x-1/2 hidden lg:block w-full max-w-xl px-4">
            <SearchAutocomplete className="w-full" />
          </div>

          {/* Right side actions */}
          <div className="flex items-center gap-2">
            {/* Menú Crear - Solo para agentes, team leaders y admins */}
            {canCreateProperty && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    size="sm"
                    className="gap-2 bg-[#2E3376] text-white hover:bg-[#1e2255] font-semibold"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Crear</span>
                    <ChevronDown className="h-3 w-3" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuItem 
                    onClick={() => navigate("/admin?action=new")}
                    className="flex items-center gap-2 cursor-pointer"
                  >
                    <Building2 className="h-4 w-4" />
                    Nueva Propiedad
                  </DropdownMenuItem>
                  {canViewTeamStats && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem 
                        onClick={() => navigate("/team-stats")}
                        className="flex items-center gap-2 cursor-pointer"
                      >
                        <Users className="h-4 w-4" />
                        Estadísticas de Equipo
                      </DropdownMenuItem>
                    </>
                  )}
                  {isAdmin && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem 
                        onClick={() => navigate("/admin/cities")}
                        className="flex items-center gap-2 cursor-pointer"
                      >
                        <Building className="h-4 w-4" />
                        Gestionar Ciudades
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        onClick={() => navigate("/admin/neighborhoods")}
                        className="flex items-center gap-2 cursor-pointer"
                      >
                        <MapPin className="h-4 w-4" />
                        Gestionar Barrios
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        onClick={() => navigate("/admin/users")}
                        className="flex items-center gap-2 cursor-pointer"
                      >
                        <Users className="h-4 w-4" />
                        Gestionar Usuarios
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem 
                        onClick={() => navigate("/admin?tab=tools")}
                        className="flex items-center gap-2 cursor-pointer"
                      >
                        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/>
                        </svg>
                        Exportar a ML
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        onClick={() => navigate("/admin?tab=tools")}
                        className="flex items-center gap-2 cursor-pointer"
                      >
                        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 14l-5-5 1.41-1.41L12 14.17l4.59-4.58L18 11l-6 6z"/>
                        </svg>
                        Exportar a InfoCasas
                      </DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            )}

            {isAuthenticated && <NotificationBell />}
            
            {/* Theme Toggle */}
            <ThemeToggle className="text-[#2E3376] hover:bg-[#2E3376]/10" />

            {/* User menu or login button */}
            {isAuthenticated ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="gap-2 bg-transparent text-[#2E3376] hover:bg-[#2E3376]/10 hover:text-[#2E3376] font-semibold"
                  >
                    <User className="h-4 w-4" />
                    <span>{user?.name || "Usuario"}</span>
                    {getRoleBadge()}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem asChild>
                    <Link href="/profile" className="flex items-center gap-2 cursor-pointer">
                      <User className="h-4 w-4" />
                      Mi Perfil
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/favorites" className="flex items-center gap-2 cursor-pointer">
                      <Heart className="h-4 w-4" />
                      Favoritos
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/notification-preferences" className="flex items-center gap-2 cursor-pointer">
                      <Settings className="h-4 w-4" />
                      Preferencias
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/price-alerts" className="flex items-center gap-2 cursor-pointer">
                      <DollarSign className="h-4 w-4" />
                      Alertas de Precio
                    </Link>
                  </DropdownMenuItem>
                  {isAdmin && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem asChild>
                        <Link href="/admin" className="flex items-center gap-2 cursor-pointer">
                          <LayoutDashboard className="h-4 w-4" />
                          Panel Admin
                        </Link>
                      </DropdownMenuItem>
                    </>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => logout()}
                    className="text-destructive cursor-pointer"
                  >
                    <LogOut className="h-4 w-4 mr-2" />
                    Cerrar sesión
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button 
                asChild 
                size="sm" 
                className="gap-2 bg-gray-900 text-[#FFE600] hover:bg-gray-800 font-semibold border border-gray-900"
              >
                <a href={getLoginUrl()}>
                  <LogIn className="h-4 w-4" />
                  <span>Iniciar sesión</span>
                </a>
              </Button>
            )}
          </div>
        </div>

        {/* Fila inferior: Menú de navegación alineado abajo */}
        <nav className="flex items-center justify-center gap-2 pb-2 mt-auto">
          {allLinks.map((link) => (
            <Link key={link.href} href={link.href}>
              <Button
                variant="ghost"
                size="sm"
                className={getNavButtonClasses(isActive(link.href), link.href === "/about" ? 'about' : link.href === "/properties" ? 'properties' : 'normal')}
              >
                {link.label}
              </Button>
            </Link>
          ))}
        </nav>
      </div>

      {/* Mobile Header */}
      <div className="container md:hidden">
        {/* Fila superior móvil: Logo y acciones */}
        <div className="flex items-center justify-between h-14 py-2">
          {/* Logo móvil */}
          <Link href="/" className="flex items-center">
            <img 
              src="/logo-botta.png" 
              alt="Botta Propiedades" 
              className="h-12 w-auto object-contain"
            />
          </Link>

          {/* Acciones móviles */}
          <div className="flex items-center gap-1">

            {/* Menú Crear móvil - Solo para agentes y admins */}
            {canCreateProperty && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    size="icon"
                    className="h-9 w-9 bg-[#2E3376] text-white hover:bg-[#1e2255]"
                  >
                    <Plus className="h-5 w-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuItem 
                    onClick={() => navigate("/admin?action=new")}
                    className="flex items-center gap-2 cursor-pointer"
                  >
                    <Building2 className="h-4 w-4" />
                    Nueva Propiedad
                  </DropdownMenuItem>
                  {canViewTeamStats && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem 
                        onClick={() => navigate("/team-stats")}
                        className="flex items-center gap-2 cursor-pointer"
                      >
                        <Users className="h-4 w-4" />
                        Estadísticas de Equipo
                      </DropdownMenuItem>
                    </>
                  )}
                  {isAdmin && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem 
                        onClick={() => navigate("/admin/cities")}
                        className="flex items-center gap-2 cursor-pointer"
                      >
                        <Building className="h-4 w-4" />
                        Gestionar Ciudades
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        onClick={() => navigate("/admin/neighborhoods")}
                        className="flex items-center gap-2 cursor-pointer"
                      >
                        <MapPin className="h-4 w-4" />
                        Gestionar Barrios
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        onClick={() => navigate("/admin/users")}
                        className="flex items-center gap-2 cursor-pointer"
                      >
                        <Users className="h-4 w-4" />
                        Gestionar Usuarios
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem 
                        onClick={() => navigate("/admin?tab=tools")}
                        className="flex items-center gap-2 cursor-pointer"
                      >
                        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/>
                        </svg>
                        Exportar a ML
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        onClick={() => navigate("/admin?tab=tools")}
                        className="flex items-center gap-2 cursor-pointer"
                      >
                        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 14l-5-5 1.41-1.41L12 14.17l4.59-4.58L18 11l-6 6z"/>
                        </svg>
                        Exportar a InfoCasas
                      </DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            )}

            {/* Notificaciones móvil */}
            {isAuthenticated && <NotificationBell />}

            {/* Usuario móvil */}
            {isAuthenticated ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button 
                    variant="ghost" 
                    size="icon"
                    className="h-9 w-9 bg-transparent text-gray-800 hover:bg-black/10"
                  >
                    <User className="h-5 w-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <div className="px-2 py-1.5 text-sm font-medium text-gray-700 border-b">
                    {user?.name || "Usuario"}
                  </div>
                  <DropdownMenuItem asChild>
                    <Link href="/favorites" className="flex items-center gap-2 cursor-pointer">
                      <Heart className="h-4 w-4" />
                      Favoritos
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/notification-preferences" className="flex items-center gap-2 cursor-pointer">
                      <Settings className="h-4 w-4" />
                      Preferencias
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/price-alerts" className="flex items-center gap-2 cursor-pointer">
                      <DollarSign className="h-4 w-4" />
                      Alertas de Precio
                    </Link>
                  </DropdownMenuItem>
                  {isAdmin && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem asChild>
                        <Link href="/admin" className="flex items-center gap-2 cursor-pointer">
                          <LayoutDashboard className="h-4 w-4" />
                          Panel Admin
                        </Link>
                      </DropdownMenuItem>
                    </>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => logout()}
                    className="text-destructive cursor-pointer"
                  >
                    <LogOut className="h-4 w-4 mr-2" />
                    Cerrar sesión
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button 
                asChild 
                size="icon"
                className="h-9 w-9 bg-gray-900 text-[#FFE600] hover:bg-gray-800"
              >
                <a href={getLoginUrl()}>
                  <LogIn className="h-5 w-5" />
                </a>
              </Button>
            )}

            {/* Theme Toggle - Móvil */}
            <ThemeToggle className="h-9 w-9 text-[#2E3376] hover:bg-[#2E3376]/10" size="icon" />

            {/* Botón menú hamburguesa */}
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9 bg-transparent text-gray-800 hover:bg-black/10"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </Button>
          </div>
        </div>

        {/* Barra de búsqueda móvil con botón de filtros */}
        <div className="pb-2 px-1 flex gap-2">
          <div className="flex-1">
            <SearchAutocomplete 
              className="w-full" 
              onSearch={() => {}}
            />
          </div>
          <Button
            variant="outline"
            size="icon"
            onClick={() => setMobileFiltersOpen(true)}
            className="bg-[#2E3376] border-[#2E3376] text-white hover:bg-[#252a5f] hover:text-white shrink-0"
          >
            <SlidersHorizontal className="h-4 w-4" />
          </Button>
        </div>

        {/* Panel lateral de filtros móvil */}
        <Sheet open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
          <SheetContent side="right" className="w-[85vw] max-w-[400px] p-0 overflow-y-auto">
            <SheetHeader className="p-4 border-b bg-[#2E3376] text-white">
              <SheetTitle className="text-white flex items-center gap-2">
                <SlidersHorizontal className="h-5 w-5" />
                Filtros
              </SheetTitle>
              <SheetDescription className="text-white/70">
                Ajusta los filtros para encontrar tu propiedad ideal
              </SheetDescription>
            </SheetHeader>
            
            <div className="p-4 space-y-6">
              {/* Tipo de propiedad */}
              <div className="space-y-3">
                <Label className="text-sm font-semibold text-[#2E3376]">Tipo de propiedad</Label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { value: '', label: 'Todas' },
                    { value: 'casa', label: 'Casas' },
                    { value: 'apartamento', label: 'Apartamentos' },
                    { value: 'ph', label: 'PH' },
                    { value: 'terreno', label: 'Terrenos' },
                    { value: 'chacra', label: 'Chacras' },
                    { value: 'comercial', label: 'Locales' },
                    { value: 'oficina', label: 'Oficinas' },
                    { value: 'garage', label: 'Garajes' },
                    { value: 'deposito', label: 'Depósitos' },
                  ].map((type) => (
                    <Button
                      key={type.value}
                      variant={tempFilters.propertyType === type.value ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setTempFilters(prev => ({ ...prev, propertyType: type.value }))}
                      className={tempFilters.propertyType === type.value 
                        ? 'bg-[#2E3376] hover:bg-[#252a5f]' 
                        : 'border-gray-300 hover:border-[#2E3376] hover:text-[#2E3376]'
                      }
                    >
                      {type.label}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Tipo de operación */}
              <div className="space-y-3">
                <Label className="text-sm font-semibold text-[#2E3376]">Tipo de operación</Label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { value: '', label: 'Todas' },
                    { value: 'venta', label: 'Venta', color: 'green' },
                    { value: 'alquiler', label: 'Alquiler', color: 'blue' },
                    { value: 'temporal', label: 'Temporal', color: 'orange' },
                    { value: 'proyecto', label: 'Proyectos', color: 'purple' },
                  ].map((status) => (
                    <Button
                      key={status.value}
                      variant={tempFilters.status === status.value ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setTempFilters(prev => ({ ...prev, status: status.value }))}
                      className={tempFilters.status === status.value 
                        ? status.color === 'green' ? 'bg-green-600 hover:bg-green-700'
                          : status.color === 'blue' ? 'bg-blue-600 hover:bg-blue-700'
                          : status.color === 'orange' ? 'bg-orange-600 hover:bg-orange-700'
                          : status.color === 'purple' ? 'bg-purple-600 hover:bg-purple-700'
                          : 'bg-[#2E3376] hover:bg-[#252a5f]'
                        : 'border-gray-300 hover:border-[#2E3376] hover:text-[#2E3376]'
                      }
                    >
                      {status.label}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Rango de precios */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-semibold text-[#2E3376]">Rango de precio</Label>
                  <span className="text-xs text-gray-500">
                    USD {tempFilters.minPrice.toLocaleString()} - {tempFilters.maxPrice >= 1000000 ? 'Sin límite' : `USD ${tempFilters.maxPrice.toLocaleString()}`}
                  </span>
                </div>
                <Slider
                  value={[tempFilters.minPrice, tempFilters.maxPrice]}
                  onValueChange={(values) => setTempFilters(prev => ({ 
                    ...prev, 
                    minPrice: values[0], 
                    maxPrice: values[1] 
                  }))}
                  min={0}
                  max={1000000}
                  step={10000}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-gray-400">
                  <span>USD 0</span>
                  <span>USD 1M+</span>
                </div>
                {/* Inputs de precio manual */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs text-gray-500">Mínimo</Label>
                    <Input
                      type="number"
                      placeholder="0"
                      value={tempFilters.minPrice || ''}
                      onChange={(e) => setTempFilters(prev => ({ 
                        ...prev, 
                        minPrice: parseInt(e.target.value) || 0 
                      }))}
                      className="h-9 text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-gray-500">Máximo</Label>
                    <Input
                      type="number"
                      placeholder="Sin límite"
                      value={tempFilters.maxPrice >= 1000000 ? '' : tempFilters.maxPrice}
                      onChange={(e) => setTempFilters(prev => ({ 
                        ...prev, 
                        maxPrice: parseInt(e.target.value) || 1000000 
                      }))}
                      className="h-9 text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Botón Cerca de mí */}
              <div className="space-y-3">
                <Label className="text-sm font-semibold text-[#2E3376]">Ubicación</Label>
                <Button
                  variant="outline"
                  className="w-full border-red-300 text-red-700 hover:bg-red-50 hover:border-red-400"
                  onClick={() => {
                    handleNearbySearch();
                    setMobileFiltersOpen(false);
                  }}
                  disabled={isGettingLocation}
                >
                  {isGettingLocation ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Navigation className="h-4 w-4 mr-2" />
                  )}
                  Propiedades cerca de mí
                </Button>
              </div>
            </div>

            <SheetFooter className="p-4 border-t bg-gray-50 flex-col gap-2">
              <Button
                className="w-full bg-[#2E3376] hover:bg-[#252a5f]"
                onClick={() => {
                  const params = new URLSearchParams();
                  if (tempFilters.propertyType) params.set('propertyType', tempFilters.propertyType);
                  if (tempFilters.status) params.set('status', tempFilters.status);
                  if (tempFilters.minPrice > 0) params.set('minPrice', tempFilters.minPrice.toString());
                  if (tempFilters.maxPrice < 1000000) params.set('maxPrice', tempFilters.maxPrice.toString());
                  const queryString = params.toString();
                  navigate(queryString ? `/properties?${queryString}` : '/properties');
                  setMobileFiltersOpen(false);
                }}
              >
                Aplicar filtros
              </Button>
              <Button
                variant="outline"
                className="w-full"
                onClick={() => {
                  setTempFilters({ propertyType: '', status: '', minPrice: 0, maxPrice: 1000000 });
                  navigate('/properties');
                  setMobileFiltersOpen(false);
                }}
              >
                Limpiar filtros
              </Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>

        {/* Chips de filtros activos removibles con animaciones */}
        {(getUrlParams().propertyType || getUrlParams().status) && (
          <div className="pb-2 px-1 animate-in fade-in slide-in-from-top-2 duration-300">
            <div className="flex flex-wrap gap-1.5 items-center">
              {/* Contador de resultados */}
              <Badge 
                variant="outline" 
                className="bg-white/80 text-[#2E3376] border-[#2E3376]/30 text-[10px] font-semibold animate-in zoom-in-95 duration-200 h-5 px-1.5"
              >
                {isCountLoading ? (
                  <span className="flex items-center gap-1">
                    <span className="h-1.5 w-1.5 bg-[#2E3376] rounded-full animate-pulse" />
                    ...
                  </span>
                ) : (
                  `${propertiesCount || 0} prop.`
                )}
              </Badge>
              
              {getUrlParams().propertyType && (
                <Link href={buildFilterUrl({ propertyType: null })}>
                  <Badge 
                    className="bg-[#2E3376] text-white hover:bg-[#252a5f] cursor-pointer gap-0.5 pr-1 text-[10px] animate-in zoom-in-95 duration-200 hover:scale-105 transition-transform h-5 px-1.5"
                  >
                    {getUrlParams().propertyType === 'casa' && 'Casas'}
                    {getUrlParams().propertyType === 'apartamento' && 'Aptos'}
                    {getUrlParams().propertyType === 'terreno' && 'Terrenos'}
                    {getUrlParams().propertyType === 'chacra' && 'Chacras'}
                    {getUrlParams().propertyType === 'comercial' && 'Locales'}
                    {getUrlParams().propertyType === 'oficina' && 'Oficinas'}
                    <X className="h-2.5 w-2.5 hover:rotate-90 transition-transform duration-200" />
                  </Badge>
                </Link>
              )}
              
              {getUrlParams().status && (
                <Link href={buildFilterUrl({ status: null })}>
                  <Badge 
                    className={`cursor-pointer gap-0.5 pr-1 text-[10px] animate-in zoom-in-95 duration-200 hover:scale-105 transition-transform h-5 px-1.5 ${
                      getUrlParams().status === 'venta' ? 'bg-green-600 hover:bg-green-700' :
                      getUrlParams().status === 'alquiler' ? 'bg-blue-600 hover:bg-blue-700' :
                      getUrlParams().status === 'temporal' ? 'bg-orange-600 hover:bg-orange-700' :
                      'bg-purple-600 hover:bg-purple-700'
                    } text-white`}
                  >
                    {getUrlParams().status === 'venta' && 'Venta'}
                    {getUrlParams().status === 'alquiler' && 'Alquiler'}
                    {getUrlParams().status === 'temporal' && 'Temporal'}
                    {getUrlParams().status === 'proyecto' && 'Proyectos'}
                    <X className="h-2.5 w-2.5 hover:rotate-90 transition-transform duration-200" />
                  </Badge>
                </Link>
              )}
              
              {(getUrlParams().propertyType && getUrlParams().status) && (
                <Link href="/properties">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-5 px-1.5 text-[10px] text-red-600 hover:text-red-700 hover:bg-red-50 animate-in fade-in duration-300 hover:scale-105 transition-transform"
                  >
                    Limpiar
                  </Button>
                </Link>
              )}
              
              {/* Botón para guardar búsqueda favorita */}
              {isAuthenticated && (getUrlParams().propertyType || getUrlParams().status) && (
                <Dialog open={saveSearchDialogOpen} onOpenChange={setSaveSearchDialogOpen}>
                  <DialogTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-5 px-1.5 text-[10px] text-amber-600 hover:text-amber-700 hover:bg-amber-50 animate-in fade-in duration-300 hover:scale-105 transition-transform gap-0.5"
                    >
                      <Bookmark className="h-2.5 w-2.5" />
                      Guardar
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                      <DialogTitle className="flex items-center gap-2">
                        <Star className="h-5 w-5 text-amber-500" />
                        Guardar búsqueda
                      </DialogTitle>
                      <DialogDescription>
                        Guarda esta combinación de filtros para acceder rápidamente en el futuro.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="py-4">
                      <div className="mb-4">
                        <label className="text-sm font-medium text-gray-700 mb-2 block">
                          Nombre de la búsqueda
                        </label>
                        <Input
                          placeholder="Ej: Casas en venta en Montevideo"
                          value={searchName}
                          onChange={(e) => setSearchName(e.target.value)}
                          className="w-full"
                        />
                      </div>
                      <div className="bg-gray-50 rounded-lg p-3">
                        <p className="text-xs text-gray-500 mb-2">Filtros a guardar:</p>
                        <div className="flex flex-wrap gap-2">
                          {getUrlParams().propertyType && (
                            <Badge className="bg-[#2E3376] text-white text-xs">
                              {getUrlParams().propertyType === 'casa' && 'Casas'}
                              {getUrlParams().propertyType === 'apartamento' && 'Apartamentos'}
                              {getUrlParams().propertyType === 'terreno' && 'Terrenos'}
                              {getUrlParams().propertyType === 'chacra' && 'Chacras'}
                              {getUrlParams().propertyType === 'comercial' && 'Locales'}
                              {getUrlParams().propertyType === 'oficina' && 'Oficinas'}
                            </Badge>
                          )}
                          {getUrlParams().status && (
                            <Badge className={`text-white text-xs ${
                              getUrlParams().status === 'venta' ? 'bg-green-600' :
                              getUrlParams().status === 'alquiler' ? 'bg-blue-600' :
                              getUrlParams().status === 'temporal' ? 'bg-orange-600' :
                              'bg-purple-600'
                            }`}>
                              {getUrlParams().status === 'venta' && 'Venta'}
                              {getUrlParams().status === 'alquiler' && 'Alquiler'}
                              {getUrlParams().status === 'temporal' && 'Temporal'}
                              {getUrlParams().status === 'proyecto' && 'Proyectos'}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button
                        variant="outline"
                        onClick={() => setSaveSearchDialogOpen(false)}
                      >
                        Cancelar
                      </Button>
                      <Button
                        onClick={() => {
                          const params = getUrlParams();
                          const defaultName = [
                            params.propertyType === 'casa' ? 'Casas' :
                            params.propertyType === 'apartamento' ? 'Apartamentos' :
                            params.propertyType === 'terreno' ? 'Terrenos' :
                            params.propertyType === 'chacra' ? 'Chacras' :
                            params.propertyType === 'comercial' ? 'Locales' :
                            params.propertyType === 'oficina' ? 'Oficinas' : '',
                            params.status === 'venta' ? 'en Venta' :
                            params.status === 'alquiler' ? 'en Alquiler' :
                            params.status === 'temporal' ? 'Temporales' :
                            params.status === 'proyecto' ? 'Proyectos' : '',
                          ].filter(Boolean).join(' ');
                          
                          saveSearchMutation.mutate({
                            name: searchName.trim() || defaultName || 'Mi búsqueda',
                            filters: {
                              propertyType: params.propertyType || undefined,
                              status: params.status || undefined,
                            },
                          });
                        }}
                        disabled={saveSearchMutation.isPending}
                        className="bg-amber-500 hover:bg-amber-600 text-white"
                      >
                        {saveSearchMutation.isPending ? (
                          <span className="flex items-center gap-2">
                            <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            Guardando...
                          </span>
                        ) : (
                          <span className="flex items-center gap-2">
                            <Check className="h-4 w-4" />
                            Guardar
                          </span>
                        )}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Mobile Navigation Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-yellow-500/30 bg-[#FFE600] animate-in slide-in-from-top-2 duration-200">
          <nav className="container py-3 flex flex-col gap-1">
            {allLinks.map((link) => (
              <Link key={link.href} href={link.href}>
                <Button
                  variant="ghost"
                  className={`w-full justify-start h-12 text-base ${getNavButtonClasses(isActive(link.href), link.href === "/about" ? 'about' : link.href === "/properties" ? 'properties' : 'normal')}`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <link.icon className="h-5 w-5 mr-3" />
                  {link.label}
                </Button>
              </Link>
            ))}
            
            {/* Accesos rápidos adicionales en móvil */}
            <div className="border-t border-yellow-500/30 mt-2 pt-2">
              <Link href="/map">
                <Button
                  variant="ghost"
                  className="w-full justify-start h-12 text-base gap-1.5 font-semibold bg-transparent text-[#2E3376] hover:bg-[#2E3376]/10"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <MapPin className="h-5 w-5 mr-3" />
                  Ver en Mapa
                </Button>
              </Link>
              <Link href="/properties">
                <Button
                  variant="ghost"
                  className="w-full justify-start h-12 text-base gap-1.5 font-semibold bg-transparent text-[#2E3376] hover:bg-[#2E3376]/10"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Building2 className="h-5 w-5 mr-3" />
                  Todas las Propiedades
                </Button>
              </Link>
            </div>

            {/* Contacto en móvil */}
            <div className="border-t border-yellow-500/30 mt-2 pt-3">
              <a 
                href="tel:+59897300128" 
                className="flex items-center gap-3 px-4 py-2 text-[#2E3376] font-medium"
              >
                <Phone className="h-5 w-5" />
                +598 97 300 128
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
