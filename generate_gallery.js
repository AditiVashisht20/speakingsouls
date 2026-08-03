const fs = require('fs');
const path = require('path');

const galleryDir = path.join(__dirname, 'public', 'images', 'gallery');
const outputJson = path.join(__dirname, 'src', 'components', 'photos.json');

function formatCaption(filename) {
  // Remove extension
  let name = path.parse(filename).name;
  // Clean up WhatsApp, IMG, DSC prefixes and common separators
  name = name.replace(/^WhatsApp Image \d{4}-\d{2}-\d{2} at /, '')
             .replace(/^IMG_\d{4,8}_\d{4,8}_/, '')
             .replace(/^IMG_/, '')
             .replace(/^DSC_/, '')
             .replace(/^DSC/, '')
             .replace(/ copy$/, '')
             .replace(/ \(\d+\)$/, '')
             .replace(/[_-]/g, ' ')
             .trim();
  // Capitalize words
  return name.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ') || 'Event Image';
}

try {
  if (!fs.existsSync(galleryDir)) {
    fs.mkdirSync(galleryDir, { recursive: true });
  }

  const files = fs.readdirSync(galleryDir);
  const validExtensions = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];
  
  const photos = files
    .filter(file => validExtensions.includes(path.extname(file).toLowerCase()))
    .map(file => ({
      src: `/images/gallery/${file}`,
      caption: formatCaption(file)
    }));

  fs.writeFileSync(outputJson, JSON.stringify(photos, null, 2));
  console.log(`Successfully generated ${outputJson} with ${photos.length} photos.`);
} catch (error) {
  console.error('Error generating gallery JSON:', error);
}
