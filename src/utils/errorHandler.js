const logger = require('./logger');
const config = require('../config');

class HubSpotApiError extends Error {
  constructor(message, statusCode, endpoint, responseBody) {
    super(message);
    this.name = 'HubSpotApiError';
    this.statusCode = statusCode;
    this.endpoint = endpoint;
    this.responseBody = responseBody;
  }
}

const handleHubSpotErrors = async (error, operationContext = '') => {
  if (!error.response) {
    logger.error(`Network error${operationContext ? ` during ${operationContext}` : ''}: ${error.message}`);
    throw new HubSpotApiError(`Network error: ${error.message}`, 0, '', null);
  }

  const { status, data, config: reqConfig } = error.response;
  const endpoint = reqConfig?.url || '';
  const message = data?.message || error.message;

  switch (status) {
    case 401:
    case 403:
      logger.error(`Authentication error (HTTP ${status})${operationContext ? ` during ${operationContext}` : ''}: ${message}`);
      throw new HubSpotApiError(`Authentication failed: ${message}`, status, endpoint, data);

    case 400:
    case 404:
    case 409:
    case 422:
      logger.error(`Validation error (HTTP ${status})${operationContext ? ` during ${operationContext}` : ''}: ${message}`);
      throw new HubSpotApiError(`Validation failed: ${message}`, status, endpoint, data);

    case 429: {
      const retryAfter = parseInt(error.response.headers['retry-after'], 10) || null;
      logger.warn(`Rate limit hit (HTTP 429)${operationContext ? ` during ${operationContext}` : ''}. Retry after: ${retryAfter || 'N/A'}s`);
      throw new HubSpotApiError(`Rate limited. Retry after ${retryAfter}s`, status, endpoint, data);
    }

    default:
      if (status >= 500) {
        logger.error(`Server error (HTTP ${status})${operationContext ? ` during ${operationContext}` : ''}: ${message}`);
        throw new HubSpotApiError(`Server error: ${message}`, status, endpoint, data);
      }
      logger.error(`Unexpected error (HTTP ${status})${operationContext ? ` during ${operationContext}` : ''}: ${message}`);
      throw new HubSpotApiError(`Unexpected error: ${message}`, status, endpoint, data);
  }
};

const withRetry = async (fn, context = '') => {
  const { maxRetries, retryDelayMs } = config.hubspot;
  let lastError;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      const isRetryable =
        (error instanceof HubSpotApiError && (error.statusCode === 429 || error.statusCode >= 500)) ||
        (error.response && (error.response.status === 429 || error.response.status >= 500));

      if (!isRetryable || attempt === maxRetries) {
        await handleHubSpotErrors(error, context);
      }

      const delay = error.response?.headers?.['retry-after']
        ? parseInt(error.response.headers['retry-after'], 10) * 1000
        : retryDelayMs * Math.pow(2, attempt - 1);

      logger.warn(`Retry attempt ${attempt}/${maxRetries} for ${context}. Waiting ${delay}ms...`);
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }

  await handleHubSpotErrors(lastError, context);
};

module.exports = { handleHubSpotErrors, withRetry, HubSpotApiError };
