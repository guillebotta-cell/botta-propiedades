import { invokeLLM } from "../_core/llm";
import * as db from "../db";

export interface PropertySearchFilters {
  minPrice?: number;
  maxPrice?: number;
  bedrooms?: number;
  bathrooms?: number;
  city?: string;
  propertyType?: string;
  status?: string;
  minArea?: number;
  maxArea?: number;
  features?: string[];
}

export interface AISearchResult {
  filters: PropertySearchFilters;
  explanation: string;
  confidence: number;
  originalQuery: string;
}

const SYSTEM_PROMPT = `Eres un asistente especializado en búsqueda de propiedades inmobiliarias en Uruguay. Tu tarea es interpretar consultas en lenguaje natural y extraer los filtros de búsqueda relevantes.

TIPOS DE PROPIEDAD válidos:
- casa
- apartamento
- terreno
- comercial
- oficina

ESTADOS válidos:
- venta (para comprar)
- alquiler (para alquilar)

CIUDADES comunes en Uruguay:
- Montevideo
- Punta del Este
- Maldonado
- Colonia del Sacramento
- Canelones
- Ciudad de la Costa
- Carrasco
- Pocitos
- Prado
- Buceo

CARACTERÍSTICAS comunes:
- piscina
- jardín
- garaje
- parrillero
- terraza
- balcón
- seguridad 24h
- gimnasio
- vista al mar
- cerca de la playa
- amueblado

Interpreta la consulta del usuario y extrae los filtros. Si el usuario menciona:
- "barato", "económico": precio máximo bajo (ej: 100000 USD para venta, 15000 UYU para alquiler)
- "lujoso", "premium", "de lujo": precio mínimo alto (ej: 300000 USD para venta)
- "grande", "amplio": área mínima 150m²
- "pequeño", "compacto": área máxima 80m²
- "cerca de la playa", "frente al mar": agregar a features

Responde SOLO con un JSON válido con esta estructura:
{
  "filters": {
    "minPrice": number | null,
    "maxPrice": number | null,
    "bedrooms": number | null,
    "bathrooms": number | null,
    "city": string | null,
    "propertyType": string | null,
    "status": string | null,
    "minArea": number | null,
    "maxArea": number | null,
    "features": string[] | null
  },
  "explanation": "Explicación breve de cómo interpretaste la búsqueda",
  "confidence": number entre 0 y 1
}`;

export async function parseNaturalLanguageQuery(query: string): Promise<AISearchResult> {
  try {
    const response = await invokeLLM({
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: query },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "property_search_filters",
          strict: true,
          schema: {
            type: "object",
            properties: {
              filters: {
                type: "object",
                properties: {
                  minPrice: { type: ["number", "null"] },
                  maxPrice: { type: ["number", "null"] },
                  bedrooms: { type: ["number", "null"] },
                  bathrooms: { type: ["number", "null"] },
                  city: { type: ["string", "null"] },
                  propertyType: { type: ["string", "null"] },
                  status: { type: ["string", "null"] },
                  minArea: { type: ["number", "null"] },
                  maxArea: { type: ["number", "null"] },
                  features: {
                    type: ["array", "null"],
                    items: { type: "string" },
                  },
                },
                required: [
                  "minPrice",
                  "maxPrice",
                  "bedrooms",
                  "bathrooms",
                  "city",
                  "propertyType",
                  "status",
                  "minArea",
                  "maxArea",
                  "features",
                ],
                additionalProperties: false,
              },
              explanation: { type: "string" },
              confidence: { type: "number" },
            },
            required: ["filters", "explanation", "confidence"],
            additionalProperties: false,
          },
        },
      },
    });

    const content = response.choices[0]?.message?.content;
    if (!content || typeof content !== "string") {
      throw new Error("No response from AI");
    }

    const parsed = JSON.parse(content);
    
    // Clean up null values from filters
    const cleanFilters: PropertySearchFilters = {};
    const rawFilters = parsed.filters;
    
    if (rawFilters.minPrice !== null) cleanFilters.minPrice = rawFilters.minPrice;
    if (rawFilters.maxPrice !== null) cleanFilters.maxPrice = rawFilters.maxPrice;
    if (rawFilters.bedrooms !== null) cleanFilters.bedrooms = rawFilters.bedrooms;
    if (rawFilters.bathrooms !== null) cleanFilters.bathrooms = rawFilters.bathrooms;
    if (rawFilters.city !== null) cleanFilters.city = rawFilters.city;
    if (rawFilters.propertyType !== null) cleanFilters.propertyType = rawFilters.propertyType;
    if (rawFilters.status !== null) cleanFilters.status = rawFilters.status;
    if (rawFilters.minArea !== null) cleanFilters.minArea = rawFilters.minArea;
    if (rawFilters.maxArea !== null) cleanFilters.maxArea = rawFilters.maxArea;
    if (rawFilters.features !== null && rawFilters.features.length > 0) {
      cleanFilters.features = rawFilters.features;
    }

    return {
      filters: cleanFilters,
      explanation: parsed.explanation,
      confidence: parsed.confidence,
      originalQuery: query,
    };
  } catch (error) {
    console.error("[AI Search] Error parsing query:", error);
    // Return empty filters on error
    return {
      filters: {},
      explanation: "No se pudo interpretar la búsqueda. Intenta ser más específico.",
      confidence: 0,
      originalQuery: query,
    };
  }
}

export async function searchPropertiesWithAI(query: string) {
  // Parse the natural language query
  const aiResult = await parseNaturalLanguageQuery(query);
  
  // Get all properties and filter them
  const allProperties = await db.getAllProperties();
  
  let filteredProperties = allProperties;
  const filters = aiResult.filters;
  
  // Apply filters
  if (filters.minPrice !== undefined) {
    filteredProperties = filteredProperties.filter(p => p.price >= filters.minPrice!);
  }
  if (filters.maxPrice !== undefined) {
    filteredProperties = filteredProperties.filter(p => p.price <= filters.maxPrice!);
  }
  if (filters.bedrooms !== undefined) {
    filteredProperties = filteredProperties.filter(p => p.bedrooms !== null && p.bedrooms >= filters.bedrooms!);
  }
  if (filters.bathrooms !== undefined) {
    filteredProperties = filteredProperties.filter(p => p.bathrooms !== null && p.bathrooms >= filters.bathrooms!);
  }
  if (filters.city) {
    const cityLower = filters.city.toLowerCase();
    filteredProperties = filteredProperties.filter(p => 
      p.city.toLowerCase().includes(cityLower) || 
      (p.state && p.state.toLowerCase().includes(cityLower))
    );
  }
  if (filters.propertyType) {
    filteredProperties = filteredProperties.filter(p => p.propertyType === filters.propertyType);
  }
  if (filters.status) {
    filteredProperties = filteredProperties.filter(p => p.status === filters.status);
  }
  if (filters.minArea !== undefined) {
    filteredProperties = filteredProperties.filter(p => p.area !== null && p.area >= filters.minArea!);
  }
  if (filters.maxArea !== undefined) {
    filteredProperties = filteredProperties.filter(p => p.area !== null && p.area <= filters.maxArea!);
  }
  if (filters.features && filters.features.length > 0) {
    filteredProperties = filteredProperties.filter(p => {
      if (!p.features) return false;
      const propFeatures = p.features.toLowerCase();
      return filters.features!.some(f => propFeatures.includes(f.toLowerCase()));
    });
  }
  
  return {
    properties: filteredProperties,
    aiResult,
    totalFound: filteredProperties.length,
  };
}
