const RateLimitConfig = {
  login: {
    windowMs: 10 * 60 * 1000,
    max: 5
  },
  refresh: {
    windowMs: 60 * 1000,
    max: 20
  },
  forgotPassword: {
    windowMs: 15 * 60 * 1000,
    max: 3
  }
};

export default RateLimitConfig;