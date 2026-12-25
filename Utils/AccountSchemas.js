const Joi = require("joi");
const { ROLES } = require("./Roles");
const { phone, buyerLocation, sellerLocation, businessFields, preferences } = require("./CommonSchemas");

const email = Joi.string().trim().lowercase().email().max(254).required().label("Email");
// bcrypt ignores anything past 72 bytes
const newPassword = Joi.string().min(8).max(72, "utf8").required().label("Password");
const personName = Joi.string().trim().min(2).max(80).label("Name");

const newBusiness = Joi.object({
  ...businessFields,
  name: businessFields.name.required(),
  category: businessFields.category.required(),
  phone: phone.required(),
});

const loginSchema = Joi.object({
  email,
  password: Joi.string().max(72, "utf8").required().label("Password"),
});

const signupSchema = Joi.object({
  name: personName.required(),
  email,
  password: newPassword,
  role: Joi.string()
    .valid(...Object.values(ROLES))
    .required()
    .label("Account type"),
  phone: Joi.when("role", { is: ROLES.BUYER, then: phone.required(), otherwise: Joi.forbidden() }),
  preferences: Joi.when("role", { is: ROLES.BUYER, then: preferences, otherwise: Joi.forbidden() }),
  business: Joi.when("role", { is: ROLES.SELLER, then: newBusiness.required().label("Business details"), otherwise: Joi.forbidden() }),
  location: Joi.when("role", { is: ROLES.SELLER, then: sellerLocation.required(), otherwise: buyerLocation.required() }),
});

// Every part is optional; only what is sent changes
const profileSchema = Joi.object({
  name: personName,
  phone: phone.allow(""),
  preferences,
  location: Joi.object().unknown(),
  business: Joi.object(businessFields),
})
  .min(1)
  .messages({ "object.min": "Nothing to save" });

const passwordSchema = Joi.object({
  currentPassword: Joi.string().max(72, "utf8").required().label("Current password"),
  newPassword: newPassword.label("New password"),
});

module.exports = { loginSchema, signupSchema, profileSchema, passwordSchema, buyerLocation, sellerLocation };
