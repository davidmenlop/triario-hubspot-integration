const hubSpotService = require('../services/hubSpotService');
const logger = require('../utils/logger');

const run = async () => {
  console.log('\n=== Delete HubSpot Deal ===\n');

  const args = process.argv.slice(2);
  if (args.length < 1) {
    console.log('Usage: node src/examples/delete-deal.js <dealId>');
    console.log('\nExample:');
    console.log('  node src/examples/delete-deal.js 12345');
    process.exit(1);
  }

  const [dealId] = args;

  try {
    const result = await hubSpotService.deleteHubSpotDeal(dealId);
    logger.success(`Deal ${dealId} deleted successfully!`);
    logger.info('Result:', result);
  } catch (error) {
    logger.error(`Failed to delete deal: ${error.message}`);
    process.exit(1);
  }
};

run();
