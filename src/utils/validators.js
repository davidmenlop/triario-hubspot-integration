const validateHubSpotPayload = (payload, requiredFields = [], entityType = 'entity') => {
  if (!payload || typeof payload !== 'object') {
    throw new Error(`Invalid payload for ${entityType}: must be a non-null object`);
  }

  const missing = requiredFields.filter((field) => {
    const value = field.includes('.')
      ? field.split('.').reduce((obj, key) => obj?.[key], payload)
      : payload[field];
    return value === undefined || value === null || value === '';
  });

  if (missing.length > 0) {
    throw new Error(`Missing required fields for ${entityType}: ${missing.join(', ')}`);
  }

  return true;
};

const validateContactPayload = (properties) => {
  return validateHubSpotPayload(properties, ['email'], 'contact');
};

const validateDealPayload = (properties) => {
  return validateHubSpotPayload(properties, ['dealname', 'amount'], 'deal');
};

module.exports = { validateHubSpotPayload, validateContactPayload, validateDealPayload };
