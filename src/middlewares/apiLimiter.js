import rateLimit from "express-rate-limit";

export const apiLimiter = ({ windowMs, max }) => {

  return rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res, next, options) => {
      return res.status(options.statusCode).sendResponse(
        "Too many attempts. Try again later.",
        options.statusCode
      );
    }
  });
};

export default apiLimiter;