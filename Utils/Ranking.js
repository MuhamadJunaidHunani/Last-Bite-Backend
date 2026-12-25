// The "Recommended" order: food that is about to be wasted, close by and good value comes first.
// Each part is between 0 and 1.
const WEIGHTS = { urgency: 0.3, closeness: 0.25, value: 0.2, rating: 0.1, taste: 0.1, freshness: 0.05 };

const HOUR = 3600000;

const recommendScore = (item, { favorites, tastes }, now = Date.now()) => {
  const parts = {
    urgency: 1 - Math.min(Math.max(new Date(item.availableUntil) - now, 0) / (24 * HOUR), 1),
    closeness: item.distanceKm === null ? 0.3 : 1 / (1 + item.distanceKm / 3),
    value: item.discount / 100,
    rating: item.seller.rating ? item.seller.rating / 5 : 0.6,
    taste: favorites.has(String(item.seller._id)) || tastes.has(item.category) ? 1 : 0,
    freshness: 1 - Math.min((now - new Date(item.createdAt)) / (24 * HOUR), 1),
  };

  return Object.entries(WEIGHTS).reduce((score, [name, weight]) => score + weight * parts[name], 0);
};

module.exports = { recommendScore, WEIGHTS };
