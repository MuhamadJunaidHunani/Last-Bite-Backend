const express = require("express");
const routes = express.Router();

const getHealth = require("../Controllers/HealthApis/getHealth");
const signupUser = require("../Controllers/AuthApis/Signup");
const loginUser = require("../Controllers/AuthApis/Login");
const getMe = require("../Controllers/AuthApis/getMe");
const updateProfile = require("../Controllers/ProfileApis/updateProfile");
const changePassword = require("../Controllers/ProfileApis/changePassword");
const getStats = require("../Controllers/ProfileApis/getStats");
const getListings = require("../Controllers/ListingApis/getListings");
const getListing = require("../Controllers/ListingApis/getListing");
const getMyListings = require("../Controllers/ListingApis/getMyListings");
const createListing = require("../Controllers/ListingApis/createListing");
const updateListing = require("../Controllers/ListingApis/updateListing");
const closeListing = require("../Controllers/ListingApis/closeListing");
const getShop = require("../Controllers/ShopApis/getShop");
const getFavorites = require("../Controllers/ShopApis/getFavorites");
const toggleFavorite = require("../Controllers/ShopApis/toggleFavorite");
const createOrder = require("../Controllers/OrderApis/createOrder");
const getOrders = require("../Controllers/OrderApis/getOrders");
const getOrder = require("../Controllers/OrderApis/getOrder");
const updateOrderStatus = require("../Controllers/OrderApis/updateOrderStatus");
const rateOrder = require("../Controllers/OrderApis/rateOrder");
const getNotifications = require("../Controllers/NotificationApis/getNotifications");
const readNotifications = require("../Controllers/NotificationApis/readNotifications");

const tokenChecker = require("../MiddleWares/TokenChecker");
const requireRole = require("../MiddleWares/RoleChecker");
const validateId = require("../MiddleWares/ValidateId");
const { validate, validateQuery } = require("../MiddleWares/Validate");
const { authLimiter } = require("../MiddleWares/RateLimiter");
const { loginSchema, signupSchema, profileSchema, passwordSchema } = require("../Utils/AccountSchemas");
const { listingSchema, listingFilterSchema } = require("../Utils/ListingSchemas");
const { orderSchema, statusSchema, ratingSchema } = require("../Utils/OrderSchemas");
const { ROLES } = require("../Utils/Roles");

const buyer = [tokenChecker, requireRole(ROLES.BUYER)];
const seller = [tokenChecker, requireRole(ROLES.SELLER)];

// account
routes.post("/signup", authLimiter, validate(signupSchema), signupUser);
routes.post("/login", authLimiter, validate(loginSchema), loginUser);
routes.get("/get-me", tokenChecker, getMe);
routes.patch("/me", tokenChecker, validate(profileSchema), updateProfile);
routes.patch("/me/password", authLimiter, tokenChecker, validate(passwordSchema), changePassword);
routes.get("/me/stats", tokenChecker, getStats);

// food
routes.get("/listings", buyer, validateQuery(listingFilterSchema), getListings);
routes.get("/listings/mine", seller, getMyListings);
routes.get("/listings/:id", buyer, validateId, getListing);
routes.post("/listings", seller, validate(listingSchema), createListing);
routes.patch("/listings/:id", seller, validateId, validate(listingSchema), updateListing);
routes.patch("/listings/:id/close", seller, validateId, closeListing);

// shops
routes.get("/favorites", buyer, getFavorites);
routes.get("/shops/:id", buyer, validateId, getShop);
routes.post("/shops/:id/favorite", buyer, validateId, toggleFavorite);

// orders
routes.post("/orders", buyer, validate(orderSchema), createOrder);
routes.get("/orders", tokenChecker, getOrders);
routes.get("/orders/:id", tokenChecker, validateId, getOrder);
routes.patch("/orders/:id/status", tokenChecker, validateId, validate(statusSchema), updateOrderStatus);
routes.post("/orders/:id/rating", buyer, validateId, validate(ratingSchema), rateOrder);

// notifications
routes.get("/notifications", tokenChecker, getNotifications);
routes.patch("/notifications/read", tokenChecker, readNotifications);

routes.get("/health", getHealth);

module.exports = { routes };
