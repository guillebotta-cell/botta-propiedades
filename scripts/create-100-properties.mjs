import mysql from 'mysql2/promise';

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error('DATABASE_URL not set');
  process.exit(1);
}

// Tipos de propiedades
const propertyTypes = ['casa', 'apartamento', 'terreno', 'chacra', 'comercial', 'oficina'];

// Estados
const statuses = ['venta', 'alquiler', 'alquiler_temporal', 'proyecto', 'vendido', 'alquilado'];

// Ciudades y barrios de Uruguay
const locations = [
  { city: 'Montevideo', neighborhoods: ['Pocitos', 'Carrasco', 'Punta Carretas', 'Centro', 'Malvín', 'Buceo', 'Parque Rodó', 'Cordón', 'Tres Cruces', 'La Blanqueada'] },
  { city: 'Punta del Este', neighborhoods: ['La Barra', 'José Ignacio', 'Manantiales', 'Pinares', 'San Rafael', 'Beverly Hills', 'Rincón del Indio'] },
  { city: 'Maldonado', neighborhoods: ['Centro', 'Roosevelt', 'Aiguá', 'San Carlos'] },
  { city: 'Colonia del Sacramento', neighborhoods: ['Centro Histórico', 'Real de San Carlos', 'El General'] },
  { city: 'Canelones', neighborhoods: ['Ciudad de la Costa', 'Las Piedras', 'Pando', 'Atlántida', 'Parque del Plata'] },
  { city: 'Rocha', neighborhoods: ['La Paloma', 'La Pedrera', 'Cabo Polonio', 'Punta del Diablo'] },
];

// Imágenes de ejemplo por tipo de propiedad
const imagesByType = {
  casa: [
    'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800',
    'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800',
    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800',
  ],
  apartamento: [
    'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800',
    'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800',
    'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800',
  ],
  terreno: [
    'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800',
    'https://images.unsplash.com/photo-1628624747186-a941c476b7ef?w=800',
  ],
  chacra: [
    'https://images.unsplash.com/photo-1500076656116-558758c991c1?w=800',
    'https://images.unsplash.com/photo-1416331108676-a22ccb276e35?w=800',
    'https://images.unsplash.com/photo-1595877244574-e90ce41ce089?w=800',
  ],
  comercial: [
    'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800',
    'https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=800',
  ],
  oficina: [
    'https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=800',
    'https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=800',
  ],
};

// Características por tipo
const featuresByType = {
  casa: ['Jardín', 'Piscina', 'Parrillero', 'Garaje', 'Aire acondicionado', 'Calefacción', 'Alarma', 'Portón eléctrico'],
  apartamento: ['Balcón', 'Terraza', 'Gimnasio', 'Piscina común', 'Portería 24h', 'Garaje', 'Aire acondicionado', 'Ascensor'],
  terreno: ['Servicios disponibles', 'Esquina', 'Frente amplio', 'Arbolado'],
  chacra: ['Casa principal', 'Galpón', 'Aguada natural', 'Alambrado perimetral', 'Monte nativo', 'Corrales'],
  comercial: ['Vidriera', 'Depósito', 'Baño', 'Aire acondicionado', 'Estacionamiento'],
  oficina: ['Recepción', 'Sala de reuniones', 'Kitchenette', 'Aire acondicionado', 'Estacionamiento'],
};

// Títulos por tipo y estado
function generateTitle(type, status, city, neighborhood) {
  const typeNames = {
    casa: 'Casa',
    apartamento: 'Apartamento',
    terreno: 'Terreno',
    chacra: 'Chacra',
    comercial: 'Local Comercial',
    oficina: 'Oficina',
  };
  
  const statusNames = {
    venta: 'en Venta',
    alquiler: 'en Alquiler',
    alquiler_temporal: 'Alquiler Temporal',
    proyecto: 'en Proyecto',
    vendido: 'Vendida',
    alquilado: 'Alquilada',
  };
  
  const adjectives = ['Hermosa', 'Moderna', 'Amplia', 'Luminosa', 'Excelente', 'Espectacular', 'Única', 'Impecable'];
  const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
  
  return `${adj} ${typeNames[type]} ${statusNames[status]} en ${neighborhood || city}`;
}

// Descripción por tipo
function generateDescription(type, bedrooms, bathrooms, area, features) {
  const descriptions = {
    casa: `Excelente casa con ${bedrooms} dormitorios y ${bathrooms} baños. Superficie de ${area} m². ${features}. Ideal para familia. Ubicación privilegiada con fácil acceso a servicios.`,
    apartamento: `Moderno apartamento de ${bedrooms} dormitorios y ${bathrooms} baños. ${area} m² de superficie. ${features}. Edificio con amenities. Excelente ubicación.`,
    terreno: `Terreno de ${area} m² con excelente ubicación. ${features}. Ideal para construir. Todos los servicios disponibles en la zona.`,
    chacra: `Chacra productiva con excelente potencial. ${features}. Ubicación estratégica con buen acceso. Ideal para emprendimiento agropecuario o residencia rural.`,
    comercial: `Local comercial de ${area} m² en zona de alto tránsito. ${features}. Ideal para diversos rubros comerciales. Excelente visibilidad.`,
    oficina: `Oficina de ${area} m² en edificio empresarial. ${features}. Ambiente profesional. Excelente conectividad y servicios.`,
  };
  return descriptions[type];
}

// Generar precio según tipo y estado
function generatePrice(type, status, area) {
  const basePrices = {
    casa: { venta: 2500, alquiler: 15, alquiler_temporal: 50, proyecto: 2000 },
    apartamento: { venta: 2800, alquiler: 18, alquiler_temporal: 60, proyecto: 2200 },
    terreno: { venta: 150, alquiler: 2, alquiler_temporal: 5, proyecto: 100 },
    chacra: { venta: 5000, alquiler: 30, alquiler_temporal: 100, proyecto: 4000 },
    comercial: { venta: 3000, alquiler: 25, alquiler_temporal: 80, proyecto: 2500 },
    oficina: { venta: 3500, alquiler: 30, alquiler_temporal: 90, proyecto: 2800 },
  };
  
  const effectiveStatus = (status === 'vendido' || status === 'alquilado') ? 'venta' : status;
  const basePrice = basePrices[type][effectiveStatus] || basePrices[type].venta;
  
  // Variación de precio +/- 30%
  const variation = 0.7 + Math.random() * 0.6;
  
  if (effectiveStatus === 'alquiler' || effectiveStatus === 'alquiler_temporal') {
    return Math.round(basePrice * area * variation / 10) * 10;
  }
  return Math.round(basePrice * area * variation / 1000) * 1000;
}

// Coordenadas aproximadas por ciudad
const cityCoordinates = {
  'Montevideo': { lat: -34.9011, lng: -56.1645 },
  'Punta del Este': { lat: -34.9667, lng: -54.9500 },
  'Maldonado': { lat: -34.9000, lng: -54.9500 },
  'Colonia del Sacramento': { lat: -34.4626, lng: -57.8400 },
  'Canelones': { lat: -34.5228, lng: -56.2839 },
  'Rocha': { lat: -34.4833, lng: -54.3333 },
};

function randomCoordinate(base, range = 0.05) {
  return (base + (Math.random() - 0.5) * range * 2).toFixed(6);
}

async function main() {
  const connection = await mysql.createConnection(DATABASE_URL);
  
  // Obtener el agentId del usuario admin
  const [users] = await connection.execute("SELECT id FROM users WHERE role = 'admin' LIMIT 1");
  const agentId = users.length > 0 ? users[0].id : 1;
  
  console.log(`Usando agentId: ${agentId}`);
  console.log('Generando 100 propiedades de prueba...\n');
  
  const properties = [];
  
  for (let i = 0; i < 100; i++) {
    const type = propertyTypes[i % propertyTypes.length];
    const status = statuses[Math.floor(i / 17) % statuses.length]; // Distribuir estados
    const location = locations[Math.floor(Math.random() * locations.length)];
    const neighborhood = location.neighborhoods[Math.floor(Math.random() * location.neighborhoods.length)];
    
    // Generar datos según tipo
    let bedrooms = 0, bathrooms = 0, area = 0;
    
    switch (type) {
      case 'casa':
        bedrooms = 2 + Math.floor(Math.random() * 4); // 2-5
        bathrooms = 1 + Math.floor(Math.random() * 3); // 1-3
        area = 80 + Math.floor(Math.random() * 220); // 80-300
        break;
      case 'apartamento':
        bedrooms = 1 + Math.floor(Math.random() * 3); // 1-3
        bathrooms = 1 + Math.floor(Math.random() * 2); // 1-2
        area = 40 + Math.floor(Math.random() * 110); // 40-150
        break;
      case 'terreno':
        area = 300 + Math.floor(Math.random() * 1700); // 300-2000
        break;
      case 'chacra':
        area = 5000 + Math.floor(Math.random() * 45000); // 5000-50000 (5-50 hectáreas en m²)
        break;
      case 'comercial':
        bathrooms = 1 + Math.floor(Math.random() * 2);
        area = 30 + Math.floor(Math.random() * 170); // 30-200
        break;
      case 'oficina':
        bathrooms = 1;
        area = 20 + Math.floor(Math.random() * 130); // 20-150
        break;
    }
    
    const features = featuresByType[type]
      .sort(() => Math.random() - 0.5)
      .slice(0, 3 + Math.floor(Math.random() * 3))
      .join(', ');
    
    const images = imagesByType[type];
    const coords = cityCoordinates[location.city];
    
    const property = {
      title: generateTitle(type, status, location.city, neighborhood),
      description: generateDescription(type, bedrooms, bathrooms, area, features),
      propertyType: type,
      status: status,
      price: generatePrice(type, status, area),
      currency: 'USD',
      address: `Calle ${Math.floor(Math.random() * 9000) + 1000}`,
      city: location.city,
      neighborhood: neighborhood,
      state: location.city === 'Montevideo' ? 'Montevideo' : (location.city === 'Punta del Este' || location.city === 'Maldonado' ? 'Maldonado' : location.city),
      country: 'Uruguay',
      latitude: randomCoordinate(coords.lat),
      longitude: randomCoordinate(coords.lng),
      bedrooms: bedrooms,
      bathrooms: bathrooms,
      area: area,
      yearBuilt: type !== 'terreno' && type !== 'chacra' ? 1990 + Math.floor(Math.random() * 34) : null,
      parking: type === 'casa' || type === 'apartamento' ? Math.floor(Math.random() * 3) : 0,
      features: features,
      images: JSON.stringify(images),
      agentId: agentId,
      featured: Math.random() < 0.15, // 15% destacadas
      hectares: type === 'chacra' ? (area / 10000).toFixed(2) : null,
      soilType: type === 'chacra' ? ['agricola', 'ganadero', 'mixto', 'forestal'][Math.floor(Math.random() * 4)] : null,
      hasWater: type === 'chacra' || type === 'terreno' ? Math.random() > 0.3 : null,
      hasElectricity: type === 'chacra' || type === 'terreno' ? Math.random() > 0.2 : null,
      roadAccess: type === 'chacra' ? ['asfalto', 'balasto', 'tierra'][Math.floor(Math.random() * 3)] : null,
    };
    
    properties.push(property);
  }
  
  // Insertar en lotes de 20
  const batchSize = 20;
  let inserted = 0;
  
  for (let i = 0; i < properties.length; i += batchSize) {
    const batch = properties.slice(i, i + batchSize);
    
    const placeholders = batch.map(() => 
      '(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    ).join(', ');
    
    const values = batch.flatMap(p => [
      p.title, p.description, p.propertyType, p.status, p.price, p.currency,
      p.address, p.city, p.neighborhood, p.state, p.country,
      p.latitude, p.longitude, p.bedrooms, p.bathrooms, p.area,
      p.yearBuilt, p.parking, p.features, p.images, p.agentId, p.featured,
      p.hectares, p.soilType, p.hasWater, p.hasElectricity
    ]);
    
    await connection.execute(`
      INSERT INTO properties (
        title, description, propertyType, status, price, currency,
        address, city, neighborhood, state, country,
        latitude, longitude, bedrooms, bathrooms, area,
        yearBuilt, parking, features, images, agentId, featured,
        hectares, soilType, hasWater, hasElectricity
      ) VALUES ${placeholders}
    `, values);
    
    inserted += batch.length;
    console.log(`Insertadas ${inserted} propiedades...`);
  }
  
  // Resumen
  const [counts] = await connection.execute(`
    SELECT 
      propertyType,
      status,
      COUNT(*) as count
    FROM properties
    WHERE deletedAt IS NULL AND id > 90004
    GROUP BY propertyType, status
    ORDER BY propertyType, status
  `);
  
  console.log('\n=== RESUMEN DE PROPIEDADES CREADAS ===\n');
  console.log('Por tipo y estado:');
  counts.forEach(row => {
    console.log(`  ${row.propertyType} - ${row.status}: ${row.count}`);
  });
  
  const [total] = await connection.execute('SELECT COUNT(*) as total FROM properties WHERE deletedAt IS NULL');
  console.log(`\nTotal de propiedades activas: ${total[0].total}`);
  
  await connection.end();
  console.log('\n¡100 propiedades de prueba creadas exitosamente!');
}

main().catch(console.error);
