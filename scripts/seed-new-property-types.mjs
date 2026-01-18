import mysql from 'mysql2/promise';

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error('DATABASE_URL not set');
  process.exit(1);
}

async function seedNewPropertyTypes() {
  const connection = await mysql.createConnection(DATABASE_URL);
  
  try {
    // Get admin user ID
    const [users] = await connection.execute(
      "SELECT id FROM users WHERE role = 'admin' LIMIT 1"
    );
    
    const agentId = users[0]?.id || 1;
    console.log('Using agent ID:', agentId);

    const newProperties = [
      // PH - Propiedad Horizontal
      {
        title: 'PH Moderno en Pocitos - 3 Dormitorios',
        description: 'Hermoso PH de 3 dormitorios en complejo residencial con amenities. Cuenta con living-comedor amplio, cocina equipada, 2 baños completos, terraza privada y parrillero. El complejo ofrece piscina, gimnasio y seguridad 24hs.',
        propertyType: 'ph',
        status: 'venta',
        price: 285000,
        currency: 'USD',
        address: 'Av. Brasil 2845',
        city: 'Montevideo',
        neighborhood: 'Pocitos',
        country: 'Uruguay',
        bedrooms: 3,
        bathrooms: 2,
        area: 145,
        yearBuilt: 2019,
        parking: 1,
        latitude: '-34.9118',
        longitude: '-56.1532',
        agentId,
        featured: true,
        unitsInComplex: 24,
        monthlyExpenses: 450,
        hasCommonAreas: true,
        hasPool: true,
        hasBBQ: true,
        images: JSON.stringify([
          '/property-types/ph-ai.jpg'
        ])
      },
      {
        title: 'PH Dúplex en Carrasco',
        description: 'Espectacular PH dúplex de 4 dormitorios en exclusivo complejo de Carrasco. Planta baja con living, comedor, cocina y toilette. Planta alta con 4 dormitorios y 3 baños. Jardín privado y cochera doble.',
        propertyType: 'ph',
        status: 'venta',
        price: 520000,
        currency: 'USD',
        address: 'Calle Divina Comedia 1234',
        city: 'Montevideo',
        neighborhood: 'Carrasco',
        country: 'Uruguay',
        bedrooms: 4,
        bathrooms: 3,
        area: 280,
        yearBuilt: 2021,
        parking: 2,
        latitude: '-34.8856',
        longitude: '-56.0521',
        agentId,
        featured: false,
        unitsInComplex: 12,
        monthlyExpenses: 680,
        hasCommonAreas: true,
        hasPool: true,
        hasBBQ: true,
        images: JSON.stringify([
          '/property-types/ph-ai.jpg'
        ])
      },

      // Edificio
      {
        title: 'Edificio de Apartamentos en Centro - 12 Unidades',
        description: 'Edificio completo en venta con 12 apartamentos de 1 y 2 dormitorios. Excelente ubicación en el Centro de Montevideo, cerca de la Plaza Independencia. Ideal para inversión con alta rentabilidad.',
        propertyType: 'edificio',
        status: 'venta',
        price: 1850000,
        currency: 'USD',
        address: 'Av. 18 de Julio 1456',
        city: 'Montevideo',
        neighborhood: 'Centro',
        country: 'Uruguay',
        bedrooms: 0,
        bathrooms: 0,
        area: 1200,
        yearBuilt: 1985,
        parking: 0,
        latitude: '-34.9058',
        longitude: '-56.1913',
        agentId,
        featured: true,
        totalUnits: 12,
        totalFloors: 6,
        occupancyRate: 92,
        monthlyIncome: 12500,
        images: JSON.stringify([
          '/property-types/edificio-ai.jpg'
        ])
      },
      {
        title: 'Edificio Nuevo en Punta del Este - 20 Unidades',
        description: 'Edificio de reciente construcción con 20 apartamentos premium. Vista al mar, amenities de primer nivel incluyendo piscina climatizada, gym y spa. Oportunidad única de inversión en zona de alta demanda turística.',
        propertyType: 'edificio',
        status: 'venta',
        price: 4500000,
        currency: 'USD',
        address: 'Av. Gorlero 2100',
        city: 'Punta del Este',
        neighborhood: 'Península',
        country: 'Uruguay',
        bedrooms: 0,
        bathrooms: 0,
        area: 3500,
        yearBuilt: 2023,
        parking: 30,
        latitude: '-34.9667',
        longitude: '-54.9500',
        agentId,
        featured: true,
        totalUnits: 20,
        totalFloors: 10,
        occupancyRate: 85,
        monthlyIncome: 45000,
        images: JSON.stringify([
          '/property-types/edificio-ai.jpg'
        ])
      },

      // Garage
      {
        title: 'Garage Cubierto en Pocitos - 2 Vehículos',
        description: 'Cochera cubierta para 2 vehículos en edificio residencial de Pocitos. Acceso con portón automático, seguridad 24hs y cámaras de vigilancia. Ideal para residentes de la zona.',
        propertyType: 'garage',
        status: 'venta',
        price: 35000,
        currency: 'USD',
        address: 'Calle Ellauri 850',
        city: 'Montevideo',
        neighborhood: 'Pocitos',
        country: 'Uruguay',
        bedrooms: 0,
        bathrooms: 0,
        area: 30,
        yearBuilt: 2010,
        parking: 2,
        latitude: '-34.9145',
        longitude: '-56.1498',
        agentId,
        featured: false,
        vehicleCapacity: 2,
        garageType: 'cubierto',
        hasSecurityGate: true,
        has24hSecurity: true,
        images: JSON.stringify([
          '/property-types/garage-ai.jpg'
        ])
      },
      {
        title: 'Estacionamiento Subterráneo Centro - 50 Plazas',
        description: 'Playa de estacionamiento subterráneo con capacidad para 50 vehículos. Ubicación estratégica en el Centro de Montevideo. Sistema de ventilación, iluminación LED y seguridad permanente.',
        propertyType: 'garage',
        status: 'alquiler',
        price: 8500,
        currency: 'USD',
        address: 'Calle Sarandí 456',
        city: 'Montevideo',
        neighborhood: 'Ciudad Vieja',
        country: 'Uruguay',
        bedrooms: 0,
        bathrooms: 0,
        area: 1500,
        yearBuilt: 2005,
        parking: 50,
        latitude: '-34.9089',
        longitude: '-56.2047',
        agentId,
        featured: false,
        vehicleCapacity: 50,
        garageType: 'subterraneo',
        hasSecurityGate: true,
        has24hSecurity: true,
        images: JSON.stringify([
          '/property-types/garage-ai.jpg'
        ])
      },

      // Depósito
      {
        title: 'Depósito Industrial en Zona Franca',
        description: 'Depósito industrial de 2000m² en zona franca. Altura libre de 8 metros, piso de hormigón pulido, 4 docks de carga para camiones. Ideal para logística y distribución.',
        propertyType: 'deposito',
        status: 'alquiler',
        price: 12000,
        currency: 'USD',
        address: 'Ruta 101 Km 24.5',
        city: 'Montevideo',
        neighborhood: 'Zona Franca',
        country: 'Uruguay',
        bedrooms: 0,
        bathrooms: 2,
        area: 2000,
        yearBuilt: 2015,
        parking: 10,
        latitude: '-34.8234',
        longitude: '-56.0123',
        agentId,
        featured: true,
        ceilingHeight: '8.00',
        hasTruckAccess: true,
        hasLoadingDock: true,
        floorType: 'hormigon',
        images: JSON.stringify([
          '/property-types/deposito-ai.jpg'
        ])
      },
      {
        title: 'Galpón con Oficinas en Carrasco Norte',
        description: 'Galpón de 800m² con oficinas administrativas de 150m². Altura de 6 metros, portón de acceso para camiones, patio de maniobras. Excelente ubicación con fácil acceso a rutas principales.',
        propertyType: 'deposito',
        status: 'venta',
        price: 450000,
        currency: 'USD',
        address: 'Camino Carrasco 5678',
        city: 'Montevideo',
        neighborhood: 'Carrasco Norte',
        country: 'Uruguay',
        bedrooms: 0,
        bathrooms: 3,
        area: 950,
        yearBuilt: 2008,
        parking: 8,
        latitude: '-34.8567',
        longitude: '-56.0234',
        agentId,
        featured: false,
        ceilingHeight: '6.00',
        hasTruckAccess: true,
        hasLoadingDock: false,
        floorType: 'hormigon',
        images: JSON.stringify([
          '/property-types/deposito-ai.jpg'
        ])
      }
    ];

    for (const property of newProperties) {
      const columns = Object.keys(property).join(', ');
      const placeholders = Object.keys(property).map(() => '?').join(', ');
      const values = Object.values(property);
      
      await connection.execute(
        `INSERT INTO properties (${columns}) VALUES (${placeholders})`,
        values
      );
      console.log(`Created: ${property.title}`);
    }

    console.log('\\nAll new property types seeded successfully!');
    
  } catch (error) {
    console.error('Error seeding properties:', error);
    throw error;
  } finally {
    await connection.end();
  }
}

seedNewPropertyTypes();
