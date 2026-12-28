import rateLimit from 'express-rate-limit';

const windowMs = 60 * 1000;

// Same shape as the errors from @kornorg/ecommerce-common, which the client renders
const message = {
    errors: [{ message: 'Too many requests, please try again later' }]
};

// Counters are keyed on req.ip (see 'trust proxy' in app.ts) and held in
// memory, so each replica counts separately.
// The limits can be raised by env var, e.g. for e2e runs from a single address.

const readLimiter = rateLimit({
    windowMs,
    limit: Number(process.env.READ_RATE_LIMIT) || 300,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message
});

const writeLimiter = rateLimit({
    windowMs,
    limit: Number(process.env.WRITE_RATE_LIMIT) || 60,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message
});

export { readLimiter, writeLimiter };
