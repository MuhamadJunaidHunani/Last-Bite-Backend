require("dotenv").config({ quiet: true });
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const { connectDb } = require("./Services/ConnectDb");
const { routes } = require("./Routes/Routes");
const { rateLimiter } = require("./MiddleWares/RateLimiter");
const errorHandler = require("./MiddleWares/ErrorHandler");
const validateId = require("./MiddleWares/ValidateId");
const getImage = require("./Controllers/ImageApis/getImage");

const app = express();
const isProduction = process.env.NODE_ENV === "production";
const port = process.env.PORT || 1111;

// Hosts such as Vercel sit behind a proxy; needed to read the real client IP
if (isProduction) app.set("trust proxy", 1);

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || "*" }));
// Room for the small pictures sent with posts and shop profiles
app.use(express.json({ limit: "2mb" }));
app.use(morgan(isProduction ? "combined" : "dev"));

connectDb();

// On a serverless host a request can arrive before the database is connected, so wait for it
app.use("/api/v1", async (req, res, next) => {
  if ((await connectDb()) || req.path === "/health") return next();
  return res.status(503).json({ message: "The server cannot reach its database right now. Please try again shortly." });
});

// Before the rate limiter: one page can show many pictures
app.get("/api/v1/images/:id", validateId, getImage);

app.use("/api/v1", rateLimiter, routes);

app.get("/", (req, res) => {
  res.send("Last Bite API");
});

app.use(errorHandler);

// Vercel imports the app instead of running this file directly
if (require.main === module) {
  app.listen(port, () => {
    console.log(`server is listening on http://localhost:${port}/`);
  });
}

module.exports = app;
