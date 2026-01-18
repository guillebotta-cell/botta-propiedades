import mysql from 'mysql2/promise';

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error('DATABASE_URL not set');
  process.exit(1);
}

const videoUrl = "https://www.youtube.com/watch?v=pQTrsrkjMcE";

async function main() {
  const connection = await mysql.createConnection(DATABASE_URL);
  
  // First, check current state
  const [rows] = await connection.execute('SELECT id, title, videoUrl FROM properties WHERE id = 90004');
  console.log('Current property:');
  console.log(JSON.stringify(rows, null, 2));
  
  if (rows.length > 0) {
    const propertyId = rows[0].id;
    console.log(`\nUpdating property ID: ${propertyId} with video URL: ${videoUrl}`);
    
    // Update with video URL
    await connection.execute(
      'UPDATE properties SET videoUrl = ? WHERE id = ?',
      [videoUrl, propertyId]
    );
    
    // Verify update
    const [updated] = await connection.execute('SELECT id, title, videoUrl FROM properties WHERE id = ?', [propertyId]);
    console.log('\nUpdated property:');
    console.log(JSON.stringify(updated, null, 2));
  }
  
  await connection.end();
}

main().catch(console.error);
