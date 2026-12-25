/*
  Fills the database with made-up shops and food, for trying out and demonstrating the app.

    npm run seed          add (or refresh) the demo data
    npm run seed:clear    remove it again

  Everything it creates is marked isDemo, and only that is ever removed.
  Options: --lat=24.86 --lng=67.00 --city=Karachi
*/
const fs = require("fs");
const path = require("path");
require("dotenv").config({ quiet: true, path: path.join(__dirname, "..", ".env") });
const mongoose = require("mongoose");

const UserModel = require("../Models/UserModel");
const ListingModel = require("../Models/ListingModel");
const OrderModel = require("../Models/OrderModel");
const NotificationModel = require("../Models/NotificationModel");
const ImageModel = require("../Models/ImageModel");
const { generateHash } = require("../Utils/BCrypt");
const { listingSchema } = require("../Utils/ListingSchemas");

const PASSWORD = "demo1234";
const HOUR = 3600000;
const DAY = 24 * HOUR;
const inHours = (hours) => new Date(Date.now() + hours * HOUR);
const inDays = (days) => new Date(Date.now() + days * DAY);

const argument = (name) => process.argv.find((item) => item.startsWith(`--${name}=`))?.split("=")[1];

// Where to put the demo shops: the options, else your own shop, else central Karachi
const findCentre = async () => {
  if (argument("lat") && argument("lng")) return { lat: Number(argument("lat")), lng: Number(argument("lng")), city: argument("city") ?? "Karachi" };

  const own = await UserModel.findOne({ role: "seller", isDemo: { $ne: true }, "location.lat": { $exists: true } });
  if (own) return { lat: own.location.lat, lng: own.location.lng, city: own.location.city };

  return { lat: 24.8607, lng: 67.0011, city: argument("city") ?? "Karachi" };
};

// name, kind of shop, position (km north, km east), then what they have
const meals = (title, extra) => ({ title, category: "meals", preparedAt: inHours(-1), availableUntil: inHours(8), ...extra });

const SHOPS = [
  {
    slug: "hall", name: "Al-Noor Marquee", category: "wedding_hall", at: [0.8, 0.6], cover: "buffet", rating: [4.8, 41],
    description: "Weddings and events. After every function we share the food that was not served.",
    hours: { open: "18:00", close: "23:30" }, pickupNote: "Come to the back gate and ask for the manager.",
    items: [
      meals("Chicken biryani", { reason: "event_leftover", reasonNote: "60 plates left after tonight's walima", unit: "plates", quantity: 60, maxPerOrder: 6, mode: "donate", originalPrice: 280, photo: "biryani", tags: ["halal", "spicy"], description: "Freshly cooked for tonight's walima. Bring your own containers if you can." }),
      meals("Mutton qorma with naan", { reason: "event_leftover", reasonNote: "Cooked for 400 guests, fewer came", unit: "plates", quantity: 35, maxPerOrder: 4, mode: "donate", originalPrice: 450, photo: "qorma", tags: ["halal", "contains_gluten", "contains_dairy"] }),
      { title: "Sweet laddu trays", reason: "event_leftover", reasonNote: "Unopened trays from this afternoon's nikah", category: "sweets", unit: "boxes", quantity: 12, maxPerOrder: 2, mode: "donate", originalPrice: 400, photo: "mithai", tags: ["halal", "vegetarian", "contains_dairy"], availableUntil: inHours(20) },
    ],
  },
  {
    slug: "bakery", name: "Sunrise Bakers", category: "bakery", at: [-0.5, 0.9], cover: "bakery", logo: "bread", rating: [4.7, 128],
    description: "Baked every morning. What is left at closing time goes at a big discount.",
    hours: { open: "07:00", close: "23:00" }, delivery: { enabled: true, fee: 80, radiusKm: 6 },
    items: [
      { title: "Bakery surprise bag", reason: "closing_time", reasonNote: "We close at 11 pm and bake fresh tomorrow", category: "surprise", unit: "bags", quantity: 6, maxPerOrder: 2, mode: "sell", price: 350, originalPrice: 1000, photo: "surprise", tags: ["halal", "contains_gluten", "contains_eggs", "contains_dairy"], availableUntil: inHours(10), delivery: true, description: "A mix of today's bread, buns, puffs and pastries. You find out what is inside when you open it." },
      { title: "Fresh brown bread", reason: "unsold_today", reasonNote: "Baked this morning", category: "bread", unit: "items", quantity: 14, maxPerOrder: 4, mode: "sell", price: 70, originalPrice: 180, photo: "bread", tags: ["halal", "vegetarian", "contains_gluten"], availableUntil: inHours(1.5), delivery: true },
      { title: "Butter croissants", reason: "unsold_today", reasonNote: "Made at 7 am today", category: "bakery", unit: "items", quantity: 18, maxPerOrder: 6, mode: "sell", price: 90, originalPrice: 220, photo: "croissant", tags: ["halal", "vegetarian", "contains_gluten", "contains_dairy", "contains_eggs"], availableUntil: inHours(30), delivery: true },
      { title: "Chocolate fudge cake", reason: "cancelled_order", reasonNote: "Birthday order was cancelled this evening", category: "bakery", unit: "items", quantity: 2, maxPerOrder: 1, mode: "sell", price: 900, originalPrice: 2200, photo: "cake", tags: ["halal", "contains_gluten", "contains_dairy", "contains_eggs"], availableUntil: inHours(48), delivery: true, storageNote: "Keep in the fridge and eat within 2 days." },
    ],
  },
  {
    slug: "sweets", name: "Rehmat Sweets", category: "sweets", at: [1.6, -0.7], cover: "sweetshop", rating: [4.5, 76],
    description: "Mithai and fresh snacks since 1989.",
    hours: { open: "09:00", close: "22:30" },
    items: [
      { title: "Mixed mithai box (1 kg)", reason: "unsold_today", reasonNote: "Made yesterday, still soft", category: "sweets", unit: "boxes", quantity: 9, maxPerOrder: 2, mode: "sell", price: 700, originalPrice: 1400, photo: "mithai", tags: ["halal", "vegetarian", "contains_dairy", "contains_nuts"], availableUntil: inDays(2) },
      { title: "Aloo samosas", reason: "closing_time", reasonNote: "Last batch of the day", category: "snacks", unit: "items", quantity: 45, maxPerOrder: 12, mode: "sell", price: 20, originalPrice: 50, photo: "samosa", tags: ["halal", "vegetarian", "spicy", "contains_gluten"], availableUntil: inHours(6), preparedAt: inHours(-2) },
    ],
  },
  {
    slug: "restaurant", name: "Karachi Karahi House", category: "restaurant", at: [-1.4, -1.1], cover: "karahi", rating: [4.4, 212],
    description: "Karahi, rice and curries. Kitchen closes at 1 am.",
    hours: { open: "12:00", close: "01:00" }, delivery: { enabled: true, fee: 120, radiusKm: 8 },
    items: [
      meals("Chicken karahi (half)", { reason: "cancelled_order", reasonNote: "A family booking did not come", unit: "portions", quantity: 8, maxPerOrder: 3, mode: "sell", price: 550, originalPrice: 1100, photo: "karahi", tags: ["halal", "spicy"], delivery: true, availableUntil: inHours(5) }),
      meals("Chicken fried rice", { reason: "extra_cooked", reasonNote: "We cooked more than tonight needed", unit: "portions", quantity: 12, maxPerOrder: 4, mode: "sell", price: 250, originalPrice: 520, photo: "rice", tags: ["halal", "contains_eggs"], delivery: true }),
    ],
  },
  {
    slug: "mess", name: "Campus Hostel Mess", category: "canteen", at: [2.4, 1.8], cover: "curry", rating: [4.2, 33],
    description: "Student mess. Extra lunch and dinner portions are shared, free.",
    hours: { open: "07:00", close: "22:00" },
    items: [meals("Chana curry with roti", { reason: "extra_cooked", reasonNote: "Many students have gone home for the holidays", unit: "plates", quantity: 30, maxPerOrder: 3, mode: "donate", originalPrice: 180, photo: "curry", tags: ["halal", "vegetarian", "contains_gluten"] })],
  },
  {
    slug: "mart", name: "City Mart", category: "supermarket", at: [-2.1, 1.5], cover: "aisle", rating: [4.3, 96],
    description: "Items close to their date, at half price or less.",
    hours: { open: "08:00", close: "23:59" }, delivery: { enabled: true, fee: 150, radiusKm: 10 },
    items: [
      { title: "Pantry box: rice, pasta and sauces", reason: "near_expiry", reasonNote: "All sealed, dates within the month", category: "grocery", unit: "boxes", quantity: 15, maxPerOrder: 2, mode: "sell", price: 650, originalPrice: 1500, photo: "groceries", tags: ["halal"], availableUntil: inDays(20), bestBefore: inDays(22), delivery: true },
      { title: "Orange juice (1 litre)", reason: "near_expiry", reasonNote: "Best before is this month", category: "drinks", unit: "packs", quantity: 40, maxPerOrder: 6, mode: "sell", price: 180, originalPrice: 360, photo: "juice", tags: ["halal", "vegan"], availableUntil: inDays(25), bestBefore: inDays(27), delivery: true },
      { title: "Yoghurt tubs (250 g)", reason: "near_expiry", reasonNote: "Date is tomorrow, kept chilled all along", category: "dairy", unit: "items", quantity: 30, maxPerOrder: 8, mode: "sell", price: 60, originalPrice: 150, photo: "yogurt", tags: ["halal", "vegetarian", "contains_dairy"], availableUntil: inHours(30), bestBefore: inHours(32), storageNote: "Keep chilled." },
    ],
  },
  {
    slug: "store", name: "Bismillah General Store", category: "grocery", at: [0.4, -1.9], cover: "store", rating: [4.6, 54],
    description: "Your neighbourhood store.",
    hours: { open: "08:00", close: "23:00" },
    items: [{ title: "Snack bundle (biscuits and chips)", reason: "damaged_pack", reasonNote: "Cartons got crushed in delivery, packets are sealed", category: "grocery", unit: "packs", quantity: 20, maxPerOrder: 4, mode: "sell", price: 200, originalPrice: 450, photo: "store", tags: ["halal", "vegetarian", "contains_gluten"], availableUntil: inDays(5), bestBefore: inDays(6) }],
  },
  {
    slug: "fruit", name: "Green Farm Fruit and Veg", category: "fruit_veg", at: [3.1, -0.4], cover: "produce", rating: [4.5, 61],
    description: "Ripe fruit and vegetables that should be eaten soon.",
    hours: { open: "07:00", close: "21:00" },
    items: [
      { title: "Ripe fruit basket (3 kg)", reason: "ripe", reasonNote: "Bananas and guavas have spots", category: "fruit_veg", unit: "bags", quantity: 10, maxPerOrder: 2, mode: "sell", price: 300, originalPrice: 750, photo: "fruits", tags: ["halal", "vegan"], availableUntil: inDays(1) },
      { title: "Vegetable bundle", reason: "overstock", reasonNote: "Too much came in from the farm", category: "fruit_veg", unit: "bags", quantity: 14, maxPerOrder: 2, mode: "sell", price: 150, originalPrice: 420, photo: "vegetables", tags: ["halal", "vegan"], availableUntil: inDays(1) },
    ],
  },
  {
    slug: "dairy", name: "Doodh Ghar Dairy", category: "dairy", at: [-3.0, -0.3], cover: "dairyshop", rating: [4.6, 88],
    description: "Fresh milk and eggs.",
    hours: { open: "06:00", close: "22:00" },
    items: [
      { title: "Fresh milk", reason: "unsold_today", reasonNote: "This morning's milk", category: "dairy", unit: "litres", quantity: 18, maxPerOrder: 4, mode: "sell", price: 130, originalPrice: 220, photo: "milk", tags: ["halal", "vegetarian", "contains_dairy"], availableUntil: inHours(14), storageNote: "Boil before use." },
      { title: "Farm eggs (dozen)", reason: "overstock", reasonNote: "Extra trays from our supplier", category: "dairy", unit: "dozen", quantity: 9, maxPerOrder: 2, mode: "sell", price: 240, originalPrice: 360, photo: "eggs", tags: ["halal", "vegetarian", "contains_eggs"], availableUntil: inDays(4), bestBefore: inDays(5) },
    ],
  },
  {
    slug: "home", name: "Ammi's Home Kitchen", category: "home_kitchen", at: [1.1, 2.6], cover: "cupcakes", rating: [4.9, 19],
    description: "Home cooking. We share what is left after family gatherings.",
    items: [
      meals("Home style daal and rice", { reason: "extra_cooked", reasonNote: "Guests did not come for dinner", unit: "portions", quantity: 8, maxPerOrder: 3, mode: "donate", originalPrice: 200, photo: "daal", tags: ["halal", "vegetarian"] }),
      { title: "Birthday cupcakes", reason: "event_leftover", reasonNote: "Left from my daughter's birthday", category: "bakery", unit: "items", quantity: 16, maxPerOrder: 4, mode: "donate", originalPrice: 120, photo: "cupcakes", tags: ["halal", "contains_gluten", "contains_eggs", "contains_dairy"], availableUntil: inHours(22) },
    ],
  },
  {
    slug: "pizza", name: "Slice Stop", category: "fast_food", at: [-1.2, 2.2], cover: "pizza", rating: [4.1, 143],
    description: "Pizza and burgers.",
    hours: { open: "12:00", close: "02:00" }, delivery: { enabled: true, fee: 100, radiusKm: 5 },
    items: [
      { title: "Large chicken pizza", reason: "cancelled_order", reasonNote: "Customer did not pick up, made 30 minutes ago", category: "snacks", unit: "items", quantity: 4, maxPerOrder: 2, mode: "sell", price: 650, originalPrice: 1500, photo: "pizza", tags: ["halal", "contains_gluten", "contains_dairy"], availableUntil: inHours(2), preparedAt: inHours(-0.5), delivery: true },
      { title: "Zinger style burgers", reason: "closing_time", reasonNote: "Kitchen closes soon", category: "snacks", unit: "items", quantity: 10, maxPerOrder: 4, mode: "sell", price: 220, originalPrice: 480, photo: "burger", tags: ["halal", "spicy", "contains_gluten"], availableUntil: inHours(3), preparedAt: inHours(-0.5), delivery: true },
    ],
  },
  {
    slug: "cafe", name: "Chai Adda", category: "cafe", at: [2.0, -2.3], cover: "chai", rating: [4.3, 47],
    description: "Tea, parathas and buns.",
    hours: { open: "06:00", close: "02:00" },
    items: [{ title: "Cream buns", reason: "unsold_today", reasonNote: "Baked today", category: "bakery", unit: "items", quantity: 20, maxPerOrder: 6, mode: "sell", price: 35, originalPrice: 90, photo: "buns", tags: ["halal", "vegetarian", "contains_gluten", "contains_dairy"], availableUntil: inHours(18) }],
  },
  {
    slug: "tandoor", name: "Madina Tandoor", category: "tandoor", at: [-0.9, -2.6], cover: "roti", rating: [4.7, 65],
    description: "Naan and roti. Extra bread at night is free for anyone who needs it.",
    hours: { open: "06:00", close: "23:30" },
    items: [{ title: "Tandoori roti", reason: "closing_time", reasonNote: "Dinner rush is over", category: "bread", unit: "items", quantity: 80, maxPerOrder: 10, mode: "donate", originalPrice: 25, photo: "roti", tags: ["halal", "vegan", "contains_gluten"], availableUntil: inHours(12) }],
  },
];

const clear = async () => {
  const ids = (await UserModel.find({ isDemo: true }).select("_id")).map((user) => user._id);
  await Promise.all([
    OrderModel.deleteMany({ $or: [{ buyer: { $in: ids } }, { seller: { $in: ids } }] }),
    ListingModel.deleteMany({ seller: { $in: ids } }),
    NotificationModel.deleteMany({ user: { $in: ids } }),
    ImageModel.deleteMany({ owner: { $in: ids } }),
    UserModel.updateMany({ favorites: { $in: ids } }, { $pull: { favorites: { $in: ids } } }),
  ]);
  await UserModel.deleteMany({ _id: { $in: ids } });
  return ids.length;
};

const seed = async () => {
  const centre = await findCentre();
  // About 111 km to a degree
  const point = ([north, east]) => ({ lat: centre.lat + north / 111, lng: centre.lng + east / (111 * Math.cos((centre.lat * Math.PI) / 180)) });
  const password = await generateHash(PASSWORD);

  const stored = new Map();
  const picture = async (name, owner) => {
    const key = `${owner}:${name}`;
    if (!stored.has(key)) {
      const image = await ImageModel.create({ owner, type: "image/jpeg", data: fs.readFileSync(path.join(__dirname, "demo-photos", `${name}.jpg`)) });
      stored.set(key, image._id);
    }
    return stored.get(key);
  };

  const listings = {};
  const shops = {};
  let count = 0;

  for (const shop of SHOPS) {
    const user = new UserModel({ name: `${shop.name} team`, email: `demo.${shop.slug}@example.com`, password, role: "seller", isDemo: true });
    const [stars, reviews] = shop.rating;
    user.location = { address: `${12 + count} Demo Street`, city: centre.city, ...point(shop.at) };
    user.business = {
      name: shop.name,
      category: shop.category,
      description: shop.description,
      phone: "+92 300 0000000",
      hours: shop.hours,
      delivery: shop.delivery,
      pickupNote: shop.pickupNote,
      cover: shop.cover ? await picture(shop.cover, user._id) : undefined,
      logo: shop.logo ? await picture(shop.logo, user._id) : undefined,
      ratingSum: Math.round(stars * reviews),
      ratingCount: reviews,
    };
    await user.save();
    shops[shop.slug] = user;

    for (const item of shop.items) {
      const { photo, ...details } = item;
      // The same rules the app follows, so the demo cannot drift from them
      const { error, value } = listingSchema.validate({ safetyConfirmed: true, ...details }, { errors: { wrap: { label: false } } });
      if (error) throw new Error(`${shop.name} - ${item.title}: ${error.details[0].message}`);
      const { safetyConfirmed, ...checked } = value;

      listings[`${shop.slug}:${item.title}`] = await ListingModel.create({
        ...checked,
        availableFrom: checked.availableFrom ?? new Date(),
        remaining: checked.quantity,
        maxPerOrder: checked.maxPerOrder ?? checked.quantity,
        photo: await picture(photo, user._id),
        seller: user._id,
        sellerType: shop.category,
        location: user.location,
        isDemo: true,
      });
      count += 1;
    }
  }

  // A demo buyer with some history, so the orders and impact screens have something to show
  const buyer = await UserModel.create({
    name: "Demo Buyer",
    email: "demo.buyer@example.com",
    password,
    role: "buyer",
    phone: "+92 300 1111111",
    location: { address: "Demo Area", city: centre.city, lat: centre.lat, lng: centre.lng },
    favorites: [shops.bakery._id],
    preferences: { diet: ["halal"], categories: ["bakery", "surprise"] },
    isDemo: true,
  });

  const past = [
    ["bakery", "Bakery surprise bag", 1, 2],
    ["sweets", "Aloo samosas", 8, 5],
  ];
  for (const [slug, title, quantity, daysAgo] of past) {
    const listing = listings[`${slug}:${title}`];
    const at = new Date(Date.now() - daysAgo * DAY);
    const item = { listing: listing._id, title, category: listing.category, photo: listing.photo, unit: listing.unit, quantity, price: listing.price, originalPrice: listing.originalPrice };
    const total = listing.price * quantity;
    await OrderModel.create({
      buyer: buyer._id,
      seller: shops[slug]._id,
      items: [item],
      fulfillment: "pickup",
      phone: buyer.phone,
      subtotal: total,
      deliveryFee: 0,
      total,
      savings: (listing.originalPrice - listing.price) * quantity,
      status: "completed",
      code: "1234",
      history: [{ status: "placed", at }, { status: "completed", at }],
      createdAt: at,
      isDemo: true,
    });
  }

  return { shops: SHOPS.length, listings: count, city: centre.city };
};

(async () => {
  if (!process.env.MONGO_URI) throw new Error("MONGO_URI is not set in backend/.env");
  await mongoose.connect(process.env.MONGO_URI);

  const removed = await clear();
  if (process.argv.includes("--clear")) {
    console.log(removed ? `Removed the demo data (${removed} demo accounts).` : "There was no demo data.");
  } else {
    const done = await seed();
    console.log(`Added ${done.shops} demo shops with ${done.listings} food posts in ${done.city}.`);
    console.log(`Sign in with demo.buyer@example.com, demo.bakery@example.com or demo.hall@example.com. Password: ${PASSWORD}`);
  }
})()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
