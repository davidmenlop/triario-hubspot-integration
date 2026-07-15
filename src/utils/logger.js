const SENSITIVE_KEYS = ['token', 'authorization', 'api_key', 'apikey', 'secret', 'password'];

const sanitize = (obj) => {
  if (!obj || typeof obj !== 'object') return obj;
  const sanitized = Array.isArray(obj) ? [...obj] : { ...obj };
  for (const key of Object.keys(sanitized)) {
    if (SENSITIVE_KEYS.some((s) => key.toLowerCase().includes(s))) {
      sanitized[key] = '[REDACTED]';
    } else if (typeof sanitized[key] === 'object') {
      sanitized[key] = sanitize(sanitized[key]);
    }
  }
  return sanitized;
};

const logger = {
  info: (message, data) => {
    console.log(`[INFO] ${message}`, data ? sanitize(data) : '');
  },
  warn: (message, data) => {
    console.warn(`[WARN] ${message}`, data ? sanitize(data) : '');
  },
  error: (message, data) => {
    console.error(`[ERROR] ${message}`, data ? sanitize(data) : '');
  },
  success: (message, data) => {
    console.log(`[OK] ${message}`, data ? sanitize(data) : '');
  },
};

module.exports = logger;
module.exports.sanitize = sanitize;
