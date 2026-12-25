// Express needs all four arguments to treat this as an error handler
const errorHandler = (error, req, res, next) => {
  console.error(error);
  const status = error.status || 500;

  res.status(status).json({
    message: status < 500 ? error.message : "Server error.",
  });
};

module.exports = errorHandler;
