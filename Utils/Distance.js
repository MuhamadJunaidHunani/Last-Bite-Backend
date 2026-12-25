// Straight line distance in km, or null when either side has no coordinates
const distanceKm = (from, to) => {
  if (from?.lat == null || to?.lat == null) return null;

  const radians = (degrees) => (degrees * Math.PI) / 180;
  const a = Math.sin(radians(to.lat - from.lat) / 2) ** 2 + Math.cos(radians(from.lat)) * Math.cos(radians(to.lat)) * Math.sin(radians(to.lng - from.lng) / 2) ** 2;

  return Math.round(12742 * Math.asin(Math.sqrt(a)) * 10) / 10;
};

module.exports = { distanceKm };
