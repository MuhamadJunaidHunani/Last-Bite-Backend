const Joi = require("joi");
const { FOOD_CATEGORIES, FOOD_TAGS, UNITS, MAX_HOURS, MAX_DAYS, BUSINESS_TYPES, REASONS } = require("./Constants");
const { id, picture } = require("./CommonSchemas");

const HOUR = 3600000;
const DAY = 24 * HOUR;

const listingSchema = Joi.object({
  title: Joi.string().trim().min(3).max(80).required().label("Name of the food"),
  description: Joi.string().trim().max(500).allow("").label("Description"),
  reason: Joi.string()
    .valid(...Object.keys(REASONS))
    .required()
    .label("Reason")
    .messages({ "any.required": "Say why this food is going cheap or free" }),
  reasonNote: Joi.string().trim().max(120).allow("").label("Note about the reason"),
  category: Joi.string()
    .valid(...Object.keys(FOOD_CATEGORIES))
    .required()
    .label("Category"),
  // A new picture, one already uploaded (its link or id), or null to remove it
  photo: picture.allow(null).label("Photo"),
  photoId: Joi.alternatives(id, Joi.string().uri({ scheme: ["https"] }).max(300)),
  tags: Joi.array()
    .items(Joi.string().valid(...FOOD_TAGS))
    .unique()
    .default([]),
  unit: Joi.string()
    .valid(...UNITS)
    .required()
    .label("Unit"),
  quantity: Joi.number().integer().min(1).max(10000).required().label("Quantity"),
  maxPerOrder: Joi.number().integer().min(1).max(10000).label("Limit per person"),
  mode: Joi.string().valid("donate", "sell").required().label("Free or paid"),
  price: Joi.when("mode", { is: "sell", then: Joi.number().positive().max(1000000).required().label("Price"), otherwise: Joi.forbidden() }),
  originalPrice: Joi.number().positive().max(1000000).label("Usual price"),
  availableFrom: Joi.date().iso().label("Pickup start"),
  availableUntil: Joi.date().iso().required().label("Pickup end"),
  bestBefore: Joi.date().iso().label("Best before date"),
  preparedAt: Joi.date().iso().label("Cooking time"),
  storageNote: Joi.string().trim().max(200).allow("").label("Storage note"),
  pickupNote: Joi.string().trim().max(200).allow("").label("Pickup note"),
  delivery: Joi.boolean().default(false),
  safetyConfirmed: Joi.boolean().valid(true).required().messages({ "any.only": "Please confirm the food is safe to eat", "any.required": "Please confirm the food is safe to eat" }),
}).custom((value, helpers) => {
  const fail = (message) => helpers.message({ custom: message });
  const now = Date.now();
  const from = value.availableFrom?.getTime() ?? now;
  const until = value.availableUntil.getTime();
  const label = FOOD_CATEGORIES[value.category];

  if (value.mode === "sell" && value.originalPrice !== undefined && value.originalPrice <= value.price) return fail("The usual price must be higher than your price");
  if (until <= now) return fail("The pickup time must end in the future");
  if (until <= from) return fail("Pickup must end after it starts");
  if (from > now + 7 * DAY) return fail("Pickup can start at most 7 days from now");
  if (until > now + MAX_DAYS * DAY) return fail(`Food can be listed for at most ${MAX_DAYS} days`);

  const maxHours = MAX_HOURS[value.category];
  // A minute of slack for the time spent filling in the form
  if (maxHours && until - Math.max(from, now) > maxHours * HOUR + 60000) return fail(`${label} can be offered for at most ${maxHours} hours`);

  if (value.bestBefore && value.bestBefore.getTime() <= now) return fail("This food is past its best before date");
  if (value.bestBefore && until > value.bestBefore.getTime() + 60000) return fail("Pickup must end before the best before date");

  if (value.category === "meals") {
    if (!value.preparedAt) return fail("Say when the food was cooked");
    if (now - value.preparedAt.getTime() > DAY) return fail("Food cooked more than a day ago cannot be shared");
  }
  if (value.preparedAt && value.preparedAt.getTime() > now + 60000) return fail("The cooking time cannot be in the future");

  return value;
});

const csv = (allowed) =>
  Joi.string()
    .max(300)
    .custom((value, helpers) => {
      const list = value.split(",").filter(Boolean);
      return list.every((item) => allowed.includes(item)) ? list : helpers.error("any.invalid");
    });

const listingFilterSchema = Joi.object({
  q: Joi.string().trim().max(60).allow(""),
  category: csv(Object.keys(FOOD_CATEGORIES)),
  reason: csv(Object.keys(REASONS)),
  sellerType: csv(BUSINESS_TYPES),
  mode: Joi.string().valid("donate", "sell"),
  maxPrice: Joi.number().min(0),
  minDiscount: Joi.number().min(0).max(100),
  // Food must have every one of these tags
  diet: csv(FOOD_TAGS),
  // and none of these
  avoid: csv(FOOD_TAGS),
  delivery: Joi.boolean(),
  maxKm: Joi.number().positive().max(20000),
  endsWithin: Joi.number().integer().min(1),
  minQuantity: Joi.number().integer().min(1),
  sort: Joi.string().valid("recommended", "nearest", "ending", "price", "discount", "rating", "newest").default("recommended"),
});

module.exports = { listingSchema, listingFilterSchema };
