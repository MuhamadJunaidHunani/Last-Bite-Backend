const Joi = require("joi");
const { STATUSES } = require("./OrderStatus");
const { id, phone, sellerLocation } = require("./CommonSchemas");

const orderSchema = Joi.object({
  items: Joi.array()
    .items(Joi.object({ listing: id.required(), quantity: Joi.number().integer().min(1).max(10000).required().label("Quantity") }))
    .min(1)
    .max(20)
    .required()
    .label("Items"),
  fulfillment: Joi.string().valid("pickup", "delivery").required().label("Pickup or delivery"),
  address: Joi.when("fulfillment", { is: "delivery", then: sellerLocation.required().label("Delivery address"), otherwise: Joi.forbidden() }),
  phone: phone.required(),
  note: Joi.string().trim().max(300).allow("").label("Note"),
});

const statusSchema = Joi.object({
  status: Joi.string()
    .valid(...STATUSES)
    .required()
    .label("Status"),
  code: Joi.string()
    .pattern(/^\d{4}$/)
    .label("Code")
    .messages({ "string.pattern.base": "The code is 4 digits" }),
  reason: Joi.string().trim().max(200).allow("").label("Reason"),
});

const ratingSchema = Joi.object({
  stars: Joi.number().integer().min(1).max(5).required().label("Rating"),
  comment: Joi.string().trim().max(300).allow("").label("Comment"),
});

module.exports = { orderSchema, statusSchema, ratingSchema };
