const { distanceKm } = require("./Distance");
const { HIDDEN_ADDRESS_TYPES } = require("./Constants");

const rating = (business) => (business.ratingCount ? Math.round((business.ratingSum / business.ratingCount) * 10) / 10 : null);

const orderNumber = (order) => `LB-${String(order._id).slice(-5).toUpperCase()}`;

const discountOf = ({ mode, price, originalPrice }) => {
  if (mode === "donate") return 100;
  return originalPrice > price ? Math.round((1 - price / originalPrice) * 100) : 0;
};

// Home kitchens show only the neighbourhood until something is ordered
const publicPlace = (location, type) => {
  if (!location) return null;
  if (!HIDDEN_ADDRESS_TYPES.includes(type)) return { address: location.address, city: location.city, lat: location.lat, lng: location.lng };

  const round = (value) => (value == null ? value : Math.round(value * 100) / 100);
  return { city: location.city, lat: round(location.lat), lng: round(location.lng), approximate: true };
};

// What anyone may see about a shop. `seller` is a user document.
const presentShop = (seller) => ({
  _id: seller._id,
  name: seller.business.name,
  category: seller.business.category,
  logo: seller.business.logo,
  cover: seller.business.cover,
  rating: rating(seller.business),
  ratingCount: seller.business.ratingCount,
  delivery: seller.business.delivery,
  paused: seller.business.paused,
  city: seller.location?.city,
});

// `listing.seller` must be populated with `business`
const presentListing = (listing, viewerPoint) => {
  const { business } = listing.seller;
  const km = distanceKm(viewerPoint, listing.location);
  const delivers = Boolean(listing.delivery && business.delivery?.enabled && (km === null || km <= business.delivery.radiusKm));

  return {
    _id: listing._id,
    title: listing.title,
    description: listing.description,
    category: listing.category,
    reason: listing.reason,
    reasonNote: listing.reasonNote,
    photo: listing.photo,
    tags: listing.tags,
    unit: listing.unit,
    quantity: listing.quantity,
    remaining: listing.remaining,
    maxPerOrder: listing.maxPerOrder,
    mode: listing.mode,
    price: listing.price,
    originalPrice: listing.originalPrice,
    discount: discountOf(listing),
    availableFrom: listing.availableFrom,
    availableUntil: listing.availableUntil,
    bestBefore: listing.bestBefore,
    preparedAt: listing.preparedAt,
    storageNote: listing.storageNote,
    pickupNote: listing.pickupNote || business.pickupNote,
    delivery: delivers,
    deliveryFee: delivers ? business.delivery.fee : null,
    createdAt: listing.createdAt,
    distanceKm: km,
    place: publicPlace(listing.location, business.category),
    seller: presentShop(listing.seller),
  };
};

// `order.buyer` and `order.seller` must be populated. Only the buyer gets the pickup code.
const presentOrder = (order, role) => ({
  _id: order._id,
  number: orderNumber(order),
  status: order.status,
  fulfillment: order.fulfillment,
  items: order.items,
  subtotal: order.subtotal,
  deliveryFee: order.deliveryFee,
  total: order.total,
  savings: order.savings,
  payment: order.payment,
  address: order.address,
  phone: order.phone,
  note: order.note,
  readyFrom: order.readyFrom,
  collectBy: order.collectBy,
  history: order.history,
  reason: order.reason,
  rating: order.rating?.stars ? order.rating : null,
  createdAt: order.createdAt,
  ...(role === "buyer" && { code: order.code }),
  buyer: { _id: order.buyer._id, name: order.buyer.name },
  seller: {
    ...presentShop(order.seller),
    phone: order.seller.business.phone,
    pickupNote: order.seller.business.pickupNote,
    // Ordering reveals the exact address, home kitchens included
    place: order.seller.location,
  },
});

module.exports = { presentShop, presentListing, presentOrder, publicPlace, discountOf, orderNumber };
