const hubSpotClient = require('../clients/hubSpotClient');
const logger = require('../utils/logger');

const run = async () => {
  console.log('\n=== HubSpot Connection Verification ===\n');

  try {
    const response = await hubSpotClient.get('/crm/v3/objects/contacts', {
      params: { limit: 1 },
    });

    logger.success('Connection to HubSpot API successful!');
    logger.info(`Status: ${response.status}`);
    logger.info(`Results returned: ${response.data.results.length}`);
    console.log('\nYour Private App token is working correctly.\n');
  } catch (error) {
    if (error.response) {
      logger.error(`Connection failed (HTTP ${error.response.status})`);
      if (error.response.status === 401) {
        console.error('Check your HUBSPOT_ACCESS_TOKEN in .env file.');
      } else if (error.response.status === 403) {
        console.error('Token lacks required scopes. Check your Private App configuration.');
      }
    } else {
      logger.error(`Connection failed: ${error.message}`);
    }
    process.exit(1);
  }
};

run();
