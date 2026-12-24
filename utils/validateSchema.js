const ExpressError = require("./ExpressError.js");

module.exports = (schema) => (req, res, next) => {
  let { error } = schema.validate(req.body || {});
  if (error) {
    let errMsg = error.details.map((el) => el.message).join(", ");
    throw new ExpressError(400, errMsg);
  }
  next();
};
