const { placePhoto } = require('./placePhoto');
function snapshot(raw) {
  if (raw && typeof raw === 'object') return raw;
  try { return JSON.parse(raw) || {}; } catch { return {}; }
}
// Called only after marketplace publication/completeness gates. Exact source link,
// never fuzzy business-name matching. CRM fields are never returned publicly.
async function hydrateMarketplacePhotos(db, rows) {
  const wanted = rows.filter(r => !r.claimed && r.source_label === 'Google Business Profile' && r.source_url &&
    !r.image_url && !r.profile?.photos?.length);
  const urls = [...new Set(wanted.map(r => r.source_url))];
  if (!urls.length) return rows;
  try {
    const { data, error } = await db.from('leads').select('source_detail,raw_signal').in('source_detail', urls);
    if (error) return rows; // Optional photo lookup must not hide the catalogue.
    const photos = new Map();
    for (const lead of data || []) {
      const record = snapshot(lead.raw_signal);
      const photo = placePhoto(record);
      if (photo) photos.set(lead.source_detail, photo);
    }
    return rows.map(row => {
      const photo = wanted.includes(row) && photos.get(row.source_url);
      return photo ? { ...row, image_url: photo, profile: { ...row.profile, photos: [[photo, row.name]] } } : row;
    });
  } catch { return rows; }
}
module.exports = { hydrateMarketplacePhotos };
