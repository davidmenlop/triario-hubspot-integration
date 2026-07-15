const axios = require('axios');
const config = require('../config');
const logger = require('../utils/logger');

const hubSpotClient = axios.create({
  baseURL: config.hubspot.baseUrl,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${config.hubspot.accessToken}`,
  },
});

hubSpotClient.interceptors.request.use(
  (reqConfig) => {
    logger.info(`HubSpot API Request: ${reqConfig.method?.toUpperCase()} ${reqConfig.url}`, {
      params: reqConfig.params,
    });
    return reqConfig;
  },
  (error) => Promise.reject(error)
);

hubSpotClient.interceptors.response.use(
  (response) => {
    logger.info(`HubSpot API Response: ${response.status} ${response.config.url}`);
    return response;
  },
  (error) => Promise.reject(error)
);

module.exports = hubSpotClient;
