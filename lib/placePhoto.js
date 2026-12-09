// One business photo from Apify's documented output. No reviewer/author data.
function placePhoto(record = {}) {
  const candidates = [record.imageUrl, ...(Array.isArray(record.imageUrls) ? record.imageUrls : []),
    ...(Array.isArray(record.images) ? record.images.map(p => p?.imageUrl) : [])];
  for (const value of candidates) {
    if (typeof value !== 'string') continue;
    try {
      const url = new URL(value);
      if (url.protocol === 'https:' && !url.username && !url.password &&
          /(^|\.)googleusercontent\.com$|(^|\.)ggpht\.com$/i.test(url.hostname)) return url.href;
    } catch { /* Missing or invalid photos stay on the category fallback. */ }
  }
  return null;
}
module.exports = { placePhoto };
