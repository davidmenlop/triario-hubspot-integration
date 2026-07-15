const hubSpotService = require('../services/hubSpotService');
const logger = require('../utils/logger');

const run = async () => {
  console.log('\n=== List Contact Names ===\n');

  try {
    const names = await hubSpotService.getHubSpotContactNames();
    logger.success(`Found ${names.length} contact(s):`);
    names.forEach((name, index) => {
      console.log(`  ${index + 1}. ${name}`);
    });
  } catch (error) {
    logger.error(`Failed to list contacts: ${error.message}`);
    process.exit(1);
  }
};

run();
