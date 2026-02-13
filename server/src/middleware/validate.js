const { validationResult } = require('express-validator');

/**
 * Middleware to check express-validator results
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const messages = errors.array().map((err) => err.msg);
    return res.status(400).json({ message: messages.join(', '), errors: errors.array() });
  }
  next();
};

module.exports = validate;
