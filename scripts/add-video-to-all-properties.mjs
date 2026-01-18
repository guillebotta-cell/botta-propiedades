import mysql from 'mysql2/promise';

const YOUTUBE_VIDEO_URL = 'https://www.youtube.com/watch?v=pQTrsrkjMcE';

async function main() {
  const connection = await mysql.createConnection(process.env.DATABASE_URL);
  
  try {
    // Obtener todas las propiedades
    const [properties] = await connection.execute(
      'SELECT id, videoUrl FROM properties WHERE deletedAt IS NULL'
    );
    
    console.log(`Encontradas ${properties.length} propiedades para actualizar`);
    
    let updated = 0;
    let skipped = 0;
    
    for (const property of properties) {
      // Si ya tiene el video, saltar
      if (property.videoUrl === YOUTUBE_VIDEO_URL) {
        skipped++;
        continue;
      }
      
      // Actualizar con el video de YouTube
      await connection.execute(
        'UPDATE properties SET videoUrl = ? WHERE id = ?',
        [YOUTUBE_VIDEO_URL, property.id]
      );
      
      updated++;
    }
    
    console.log(`\n✅ Proceso completado:`);
    console.log(`   - Propiedades actualizadas: ${updated}`);
    console.log(`   - Propiedades omitidas (ya tenían el video): ${skipped}`);
    console.log(`   - Total procesadas: ${properties.length}`);
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await connection.end();
  }
}

main();
