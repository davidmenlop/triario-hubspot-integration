const path = require('path');
const fs = require('fs');
const hubSpotService = require('../services/hubSpotService');
const logger = require('../utils/logger');

const run = async () => {
  console.log('\n=== Sync Deals with HubSpot ===\n');

  const dataPath = path.resolve(__dirname, '../../data/deals.json');
  const deals = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));

  logger.info(`Syncing ${deals.length} deal(s) from local JSON...`);

  try {
    const results = await hubSpotService.syncDealsWithHubSpot(deals);
    console.log('\n--- Sync Results ---');
    logger.success(`Created: ${results.created.length}`);
    logger.success(`Updated: ${results.updated.length}`);
    logger.warn(`Failed: ${results.failed.length}`);

    if (results.failed.length > 0) {
      console.log('\nFailed deals:');
      results.failed.forEach((f) => console.log(`  - ${f.dealname}: ${f.error}`));
    }
  } catch (error) {
    logger.error(`Sync failed: ${error.message}`);
    process.exit(1);
  }
};

run();
