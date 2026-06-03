import sharp from 'sharp';
import fs from 'fs';

async function generate() {
  console.log('Generating PNG icons from SVG...');
  const svgBuffer = fs.readFileSync('./public/icon.svg');

  // Generate 192x192 PNG
  await sharp(svgBuffer)
    .resize(192, 192)
    .png({ compressionLevel: 9, palette: true, quality: 80 })
    .toFile('./public/icon-192.png');
  console.log('✅ Generated public/icon-192.png');

  // Generate 512x512 PNG
  await sharp(svgBuffer)
    .resize(512, 512)
    .png({ compressionLevel: 9, palette: true, quality: 80 })
    .toFile('./public/icon-512.png');
  console.log('✅ Generated public/icon-512.png');

  // Standardize screenshot-1.png to exactly 1280x720 (wide form factor)
  try {
    const input1 = './public/screenshot-1.png';
    const temp1 = './public/screenshot-1-temp.png';
    await sharp(input1)
      .resize(1280, 720, {
        fit: 'contain',
        background: { r: 15, g: 23, b: 42, alpha: 1 } // #0f172a (deep slate)
      })
      .png({ compressionLevel: 8 })
      .toFile(temp1);
    fs.renameSync(temp1, input1);
    console.log('✅ Standardized and letterboxed screenshot-1.png to exactly 1280x720');
  } catch (err) {
    console.warn('⚠️ Error standardizing screenshot-1.png:', err.message);
  }

  // Standardize screenshot-2.png to exactly 1080x1920 (narrow form factor)
  try {
    const input2 = './public/screenshot-2.png';
    const temp2 = './public/screenshot-2-temp.png';
    await sharp(input2)
      .resize(1080, 1920, {
        fit: 'contain',
        background: { r: 15, g: 23, b: 42, alpha: 1 } // #0f172a (deep slate)
      })
      .png({ compressionLevel: 8 })
      .toFile(temp2);
    fs.renameSync(temp2, input2);
    console.log('✅ Standardized and letterboxed screenshot-2.png to exactly 1080x1920');
  } catch (err) {
    console.warn('⚠️ Error standardizing screenshot-2.png:', err.message);
  }
}

generate().catch(err => {
  console.error('Error generating icons:', err);
  process.exit(1);
});
