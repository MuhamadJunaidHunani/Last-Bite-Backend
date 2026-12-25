// Kinds of places that can share food. The frontend has the same list in Enums/BusinessTypes.js.
const BUSINESS_TYPES = [
  "restaurant",
  "fast_food",
  "cafe",
  "bakery",
  "sweets",
  "tandoor",
  "wedding_hall",
  "caterer",
  "hotel",
  "canteen",
  "home_kitchen",
  "grocery",
  "supermarket",
  "dairy",
  "fruit_veg",
  "meat",
  "distributor",
  "other",
];

const FOOD_CATEGORIES = {
  surprise: "Surprise bag",
  meals: "Cooked food",
  bread: "Bread and roti",
  bakery: "Bakery",
  sweets: "Sweets",
  snacks: "Snacks",
  grocery: "Grocery",
  dairy: "Dairy and eggs",
  fruit_veg: "Fruit and veg",
  drinks: "Drinks",
  meat: "Meat",
  frozen: "Frozen food",
  other: "Other food",
};

// Why the food is going cheap or free. Buyers see this first.
const REASONS = {
  closing_time: "Shop is closing",
  unsold_today: "Made today, not sold",
  near_expiry: "Expiry date is near",
  event_leftover: "Left over from an event",
  extra_cooked: "Cooked more than needed",
  cancelled_order: "Order was cancelled",
  ripe: "Very ripe, use soon",
  damaged_pack: "Dented or torn pack",
  overstock: "Too much stock",
};

const FOOD_TAGS = ["halal", "vegetarian", "vegan", "spicy", "contains_nuts", "contains_dairy", "contains_eggs", "contains_gluten"];
const UNITS = ["portions", "plates", "items", "boxes", "bags", "packs", "dozen", "kg", "litres"];

// How long each kind of food may stay on offer, in hours. Cooked food goes off quickly.
const MAX_HOURS = { meals: 12, snacks: 24, surprise: 24, bread: 48, meat: 48, bakery: 96 };
const MAX_DAYS = 90;

// Private homes: the exact address is only shown after ordering
const HIDDEN_ADDRESS_TYPES = ["home_kitchen"];

module.exports = { BUSINESS_TYPES, REASONS, FOOD_CATEGORIES, FOOD_TAGS, UNITS, MAX_HOURS, MAX_DAYS, HIDDEN_ADDRESS_TYPES };
