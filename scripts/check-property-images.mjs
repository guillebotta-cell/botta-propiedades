import { drizzle } from 'drizzle-orm/mysql2';
import { eq } from 'drizzle-orm';
import mysql from 'mysql2/promise';

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error('DATABASE_URL not set');
  process.exit(1);
}

const images = [
  "https://d2xsxph8kpxj0f.cloudfront.net/310519663292763311/AGYtbNzECHHh6JRdtHsFoA/properties/casa-prueba/55hsthgb-exterior.jpg",
  "https://d2xsxph8kpxj0f.cloudfront.net/310519663292763311/AGYtbNzECHHh6JRdtHsFoA/properties/casa-prueba/fvwg0ueh-living.jpg",
  "https://d2xsxph8kpxj0f.cloudfront.net/310519663292763311/AGYtbNzECHHh6JRdtHsFoA/properties/casa-prueba/u2prow1z-kitchen.jpg",
  "https://d2xsxph8kpxj0f.cloudfront.net/310519663292763311/AGYtbNzECHHh6JRdtHsFoA/properties/casa-prueba/sygen1kp-bathroom.jpg",
  "https://d2xsxph8kpxj0f.cloudfront.net/310519663292763311/AGYtbNzECHHh6JRdtHsFoA/properties/casa-prueba/6gfb968x-pool.jpg",
  "https://d2xsxph8kpxj0f.cloudfront.net/310519663292763311/AGYtbNzECHHh6JRdtHsFoA/properties/casa-prueba/t5u38p88-garden.jpg"
];

async function main() {
  const connection = await mysql.createConnection(DATABASE_URL);
  
  // First, check current state
  const [rows] = await connection.execute('SELECT id, title, images FROM properties LIMIT 5');
  console.log('Current properties:');
  console.log(JSON.stringify(rows, null, 2));
  
  if (rows.length > 0) {
    const propertyId = rows[0].id;
    console.log(`\nUpdating property ID: ${propertyId}`);
    
    // Update with images
    const imagesJson = JSON.stringify(images);
    await connection.execute(
      'UPDATE properties SET images = ? WHERE id = ?',
      [imagesJson, propertyId]
    );
    
    // Verify update
    const [updated] = await connection.execute('SELECT id, title, images FROM properties WHERE id = ?', [propertyId]);
    console.log('\nUpdated property:');
    console.log(JSON.stringify(updated, null, 2));
  }
  
  await connection.end();
}

main().catch(console.error);
