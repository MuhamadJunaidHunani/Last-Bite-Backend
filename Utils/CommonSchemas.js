const Joi = require("joi");
const { BUSINESS_TYPES, FOOD_CATEGORIES, FOOD_TAGS } = require("./Constants");

const id = Joi.string().hex().length(24);

// A small picture, already resized by the browser
const picture = Joi.string()
  .max(700000)
  .pattern(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/)
  .messages({ "string.pattern.base": "{{#label}} must be a JPEG, PNG or WebP image", "string.max": "{{#label}} is too large" });

const phone = Joi.string()
  .trim()
  .pattern(/^\+?[0-9\s\-()]{7,20}$/)
  .label("Phone number")
  .messages({ "string.pattern.base": "Enter a valid phone number" });

// Buyers need only a city; a shop also needs the address people collect from
const locationSchema = (address) =>
  Joi.object({
    address,
    city: Joi.string().trim().min(2).max(60).required().label("City"),
    lat: Joi.number().min(-90).max(90),
    lng: Joi.number().min(-180).max(180),
  })
    .and("lat", "lng")
    .label("Location");

const buyerLocation = locationSchema(Joi.string().trim().max(200).allow("").label("Area"));
const sellerLocation = locationSchema(Joi.string().trim().min(5).max(200).required().label("Address"));

const businessFields = {
  name: Joi.string().trim().min(2).max(80).label("Business name"),
  category: Joi.string()
    .valid(...BUSINESS_TYPES)
    .label("Business type"),
  description: Joi.string().trim().max(300).allow("").label("Description"),
  phone,
  logo: picture.allow(null).label("Logo"),
  cover: picture.allow(null).label("Cover photo"),
  hours: Joi.object({
    open: Joi.string()
      .pattern(/^([01]\d|2[0-3]):[0-5]\d$/)
      .required()
      .label("Opening time"),
    close: Joi.string()
      .pattern(/^([01]\d|2[0-3]):[0-5]\d$/)
      .required()
      .label("Closing time"),
  }),
  delivery: Joi.object({
    enabled: Joi.boolean().required(),
    fee: Joi.number().min(0).max(5000).required().label("Delivery fee"),
    radiusKm: Joi.number().min(1).max(50).required().label("Delivery distance"),
  }),
  autoAccept: Joi.boolean(),
  paused: Joi.boolean(),
  pickupNote: Joi.string().trim().max(200).allow("").label("Pickup note"),
};

const preferences = Joi.object({
  diet: Joi.array()
    .items(Joi.string().valid(...FOOD_TAGS))
    .unique()
    .default([]),
  categories: Joi.array()
    .items(Joi.string().valid(...Object.keys(FOOD_CATEGORIES)))
    .unique()
    .default([]),
});

module.exports = { id, picture, phone, buyerLocation, sellerLocation, businessFields, preferences };
