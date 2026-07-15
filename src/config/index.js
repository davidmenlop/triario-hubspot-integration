require('dotenv').config();

const config = {
  hubspot: {
    accessToken: process.env.HUBSPOT_ACCESS_TOKEN,
    portalId: process.env.HUBSPOT_PORTAL_ID,
    pipelineId: process.env.HUBSPOT_PIPELINE_ID,
    stageId: process.env.HUBSPOT_STAGE_ID,
    baseUrl: process.env.HUBSPOT_API_BASE_URL || 'https://api.hubapi.com',
    maxRetries: parseInt(process.env.HUBSPOT_MAX_RETRIES, 10) || 3,
    retryDelayMs: parseInt(process.env.HUBSPOT_RETRY_DELAY_MS, 10) || 1000,
  },
};

const validateConfig = () => {
  const missing = [];
  if (!config.hubspot.accessToken) missing.push('HUBSPOT_ACCESS_TOKEN');
  if (!config.hubspot.pipelineId) missing.push('HUBSPOT_PIPELINE_ID');
  if (!config.hubspot.stageId) missing.push('HUBSPOT_STAGE_ID');

  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}. Check your .env file.`);
  }
};

validateConfig();

module.exports = config;
