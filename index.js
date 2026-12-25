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

if (isProduction) app.set("trust proxy", 1);

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || "*" }));
app.use(express.json({ limit: "2mb" }));
app.use(morgan(isProduction ? "combined" : "dev"));

connectDb();

app.use("/api/v1", async (req, res, next) => {
  if ((await connectDb()) || req.path === "/health") return next();
  return res.status(503).json({ message: "The server cannot reach its database right now. Please try again shortly." });
});

app.get("/api/v1/images/:id", validateId, getImage);

app.use("/api/v1", rateLimiter, routes);

app.get("/", (req, res) => {
  res.send("Last Bite API");
});

app.use(errorHandler);

if (require.main === module) {
  app.listen(port, () => {
    console.log(`server is listening on http://localhost:${port}/`);
  });
}

module.exports = app;
