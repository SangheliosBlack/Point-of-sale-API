const MAX_ATTEMPTS = 5;
const WINDOW = 10 * 60 * 1000;

import LoginAttempt  from "../models/loginAttemp.js";

export const emailLoginLimiter = async (req, res, next) => {

  const identifier = (req.body.identifier || req.body.email)?.toLowerCase().trim();

  if (!identifier) return next();

  const now = new Date();

  const result = await LoginAttempt.findOneAndUpdate(
    { email: identifier },
    {
      $inc: { attempts: 1 },
      $setOnInsert: {
        expiresAt: new Date(now.getTime() + WINDOW)
      }
    },
    {
      upsert: true,
      returnDocument: 'after'
    }
  );

  if (result.expiresAt < now) {

    result.attempts = 1;
    result.expiresAt = new Date(now.getTime() + WINDOW);
    await result.save();

    return next();
  }

  if (result.attempts > MAX_ATTEMPTS) {

    const retryAfterSeconds = Math.ceil((result.expiresAt.getTime() - Date.now()) / 1000);

    const retryAfterDate = new Date(result.expiresAt.getTime());


    res.set("Retry-After", retryAfterSeconds);

    return res.status(429).sendResponse(
      "Too many login attempts for this email",
      429,
      {
        retryAfterSeconds,
        retryAfterDate,
      }
    );
  }

  next();
};

export default emailLoginLimiter;