import rateLimit from 'express-rate-limit';

const windowMs = 15 * 60 * 1000;

// Same shape as the errors from @kornorg/ecommerce-common, which the client renders
const message = {
    errors: [{ message: 'Too many requests, please try again later' }]
};

// Counters are keyed on req.ip (see 'trust proxy' in app.ts) and held in
// memory, so each replica counts separately.
// The limits can be raised by env var, e.g. for e2e runs from a single address.

// Only failed attempts count, so successful sign ins are never throttled
const signinLimiter = rateLimit({
    windowMs,
    limit: Number(process.env.SIGNIN_RATE_LIMIT) || 20,
    skipSuccessfulRequests: true,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message
});

const signupLimiter = rateLimit({
    windowMs,
    limit: Number(process.env.SIGNUP_RATE_LIMIT) || 100,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message
});

export { signinLimiter, signupLimiter };
