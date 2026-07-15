const hubSpotService = require('../services/hubSpotService');
const logger = require('../utils/logger');

const run = async () => {
  console.log('\n=== Create HubSpot Deal ===\n');

  const dealName = `Test Deal ${Date.now()}`;
  const amount = 5000;

  try {
    const created = await hubSpotService.createHubSpotDeal(dealName, amount);
    logger.success('Deal created successfully!');
    logger.info('Deal ID:', created.id);
    logger.info('Properties:', created.properties);
  } catch (error) {
    logger.error(`Failed to create deal: ${error.message}`);
    process.exit(1);
  }
};

run();
