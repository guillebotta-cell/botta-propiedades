import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Load environment variables
const envPath = path.join(__dirname, '..', '.env');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf-8');
  envContent.split('\n').forEach(line => {
    const [key, ...valueParts] = line.split('=');
    if (key && valueParts.length > 0) {
      process.env[key.trim()] = valueParts.join('=').trim().replace(/^["']|["']$/g, '');
    }
  });
}

const FORGE_API_URL = process.env.BUILT_IN_FORGE_API_URL;
const FORGE_API_KEY = process.env.BUILT_IN_FORGE_API_KEY;
const DATABASE_URL = process.env.DATABASE_URL;

if (!FORGE_API_URL || !FORGE_API_KEY) {
  console.error('Missing FORGE API credentials');
  process.exit(1);
}

const imagesDir = path.join(__dirname, '..', 'property_images');

const images = [
  { file: 'exterior.jpg', name: 'Fachada exterior' },
  { file: 'living.jpg', name: 'Living room' },
  { file: 'kitchen.jpg', name: 'Cocina' },
  { file: 'bathroom.jpg', name: 'Baño principal' },
  { file: 'pool.jpg', name: 'Piscina' },
  { file: 'garden.jpg', name: 'Jardín' },
];

async function uploadImage(filePath, fileName) {
  const fileBuffer = fs.readFileSync(filePath);
  const blob = new Blob([fileBuffer], { type: 'image/jpeg' });
  
  const formData = new FormData();
  formData.append('file', blob, fileName);
  
  const uploadUrl = new URL('v1/storage/upload', FORGE_API_URL.replace(/\/+$/, '') + '/');
  const randomSuffix = Math.random().toString(36).substring(2, 10);
  const key = `properties/casa-prueba/${randomSuffix}-${fileName}`;
  uploadUrl.searchParams.set('path', key);
  
  const response = await fetch(uploadUrl, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${FORGE_API_KEY}`,
    },
    body: formData,
  });
  
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Upload failed: ${response.status} - ${errorText}`);
  }
  
  const result = await response.json();
  console.log(`Uploaded ${fileName}: ${result.url}`);
  return result.url;
}

async function main() {
  console.log('Starting image upload...');
  
  const uploadedUrls = [];
  
  for (const img of images) {
    const filePath = path.join(imagesDir, img.file);
    if (fs.existsSync(filePath)) {
      try {
        const url = await uploadImage(filePath, img.file);
        uploadedUrls.push(url);
      } catch (error) {
        console.error(`Error uploading ${img.file}:`, error.message);
      }
    } else {
      console.warn(`File not found: ${filePath}`);
    }
  }
  
  console.log('\nUploaded URLs:');
  console.log(JSON.stringify(uploadedUrls, null, 2));
  
  // Save URLs to a file for later use
  const outputPath = path.join(__dirname, '..', 'uploaded-images.json');
  fs.writeFileSync(outputPath, JSON.stringify(uploadedUrls, null, 2));
  console.log(`\nURLs saved to: ${outputPath}`);
}

main().catch(console.error);
