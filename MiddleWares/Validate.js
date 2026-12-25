const check = (schema, input, res) => {
  const { error, value } = schema.validate(input ?? {}, { errors: { wrap: { label: false } } });
  if (error) res.status(400).json({ message: error.details[0].message });
  return error ? null : value;
};

const validate = (schema) => (req, res, next) => {
  const value = check(schema, req.body, res);
  if (!value) return;
  req.body = value;
  next();
};

// req.query is read-only in Express 5, so the checked values go to req.filters
const validateQuery = (schema) => (req, res, next) => {
  const value = check(schema, req.query, res);
  if (!value) return;
  req.filters = value;
  next();
};

module.exports = { validate, validateQuery };
