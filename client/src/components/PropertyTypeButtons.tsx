import { Link } from "wouter";
import { trpc } from "@/lib/trpc";

interface PropertyType {
  label: string;
  value: string;
  image: string;
}

// Orden: más usados primero (Casas, Apartamentos, Terrenos, Chacras), luego comerciales, luego especiales
const propertyTypes: PropertyType[] = [
  { label: "Todos", value: "", image: "/property-types/todos-ai.jpg" },
  { label: "Casas", value: "casa", image: "/property-types/casa-ai.jpg" },
  { label: "Apartamentos", value: "apartamento", image: "/property-types/apartamento-ai.jpg" },
  { label: "PH", value: "ph", image: "/property-types/ph-ai.jpg" },
  { label: "Terrenos", value: "terreno", image: "/property-types/terreno-ai.jpg" },
  { label: "Chacras", value: "chacra", image: "/property-types/chacra-ai.jpg" },
  { label: "Locales", value: "comercial", image: "/property-types/local-ai.jpg" },
  { label: "Oficinas", value: "oficina", image: "/property-types/oficina-ai.jpg" },
  { label: "Garajes", value: "garage", image: "/property-types/garage-ai.jpg" },
  { label: "Depósitos", value: "deposito", image: "/property-types/deposito-ai.jpg" },
];

interface PropertyTypeButtonsProps {
  selectedType?: string;
  onSelect?: (value: string) => void;
  asLinks?: boolean;
  showCounts?: boolean;
}

export function PropertyTypeButtons({ 
  selectedType = "", 
  onSelect, 
  asLinks = true,
  showCounts = true 
}: PropertyTypeButtonsProps) {
  // Fetch property counts by type
  const { data: counts = {} } = trpc.properties.getCountByType.useQuery(undefined, {
    enabled: showCounts,
    staleTime: 60000, // Cache for 1 minute
  });

  const handleClick = (value: string) => {
    if (onSelect) {
      onSelect(value);
    }
  };

  const getCount = (typeValue: string): number => {
    return counts[typeValue] || 0;
  };

  const renderButton = (type: PropertyType) => {
    const isSelected = selectedType === type.value;
    const count = showCounts ? getCount(type.value) : null;
    
    const buttonContent = (
      <div className="flex flex-col items-center gap-2 group cursor-pointer">
        {/* Circular image button */}
        <div
          className={`
            relative w-16 h-16 md:w-20 md:h-20 lg:w-24 lg:h-24 rounded-full overflow-hidden
            transition-all duration-300 ease-out
            ${isSelected 
              ? 'ring-4 ring-[#FFE600] ring-offset-2 scale-110 shadow-lg' 
              : 'ring-2 ring-white/50 hover:ring-[#FFE600] hover:ring-4 hover:ring-offset-2 hover:scale-110 hover:shadow-lg'
            }
          `}
        >
          {/* Background image */}
          <img
            src={type.image}
            alt={type.label}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
          {/* Overlay gradient */}
          <div 
            className={`
              absolute inset-0 transition-all duration-300
              ${isSelected 
                ? 'bg-[#2E3376]/30' 
                : 'bg-black/20 group-hover:bg-[#2E3376]/30'
              }
            `}
          />
          {/* Selection indicator */}
          {isSelected && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-3 h-3 md:w-4 md:h-4 bg-[#FFE600] rounded-full animate-pulse" />
            </div>
          )}
          {/* Count badge */}
          {showCounts && count !== null && count > 0 && (
            <div className="absolute -top-1 -right-1 bg-[#FFE600] text-[#2E3376] text-[10px] md:text-xs font-bold rounded-full min-w-[20px] h-5 md:min-w-[24px] md:h-6 flex items-center justify-center px-1 shadow-md">
              {count > 99 ? '99+' : count}
            </div>
          )}
        </div>
        {/* Label */}
        <span 
          className={`
            text-xs md:text-sm font-medium transition-colors duration-300 text-center whitespace-nowrap
            ${isSelected 
              ? 'text-[#FFE600]' 
              : 'text-white group-hover:text-[#FFE600]'
            }
          `}
        >
          {type.label}
        </span>
      </div>
    );

    if (asLinks) {
      const href = type.value 
        ? `/properties?propertyType=${type.value}` 
        : '/properties';
      
      return (
        <Link key={type.value || 'all'} href={href}>
          {buttonContent}
        </Link>
      );
    }

    return (
      <div 
        key={type.value || 'all'} 
        onClick={() => handleClick(type.value)}
      >
        {buttonContent}
      </div>
    );
  };

  // Grid layout for both mobile and desktop
  return (
    <div className="grid grid-cols-5 gap-3 md:flex md:flex-wrap md:justify-center md:gap-6">
      {propertyTypes.map(renderButton)}
    </div>
  );
}

// Export property types for use in other components
export const PROPERTY_TYPES = propertyTypes;
