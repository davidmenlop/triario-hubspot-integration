const hubSpotService = require('../services/hubSpotService');
const logger = require('../utils/logger');

const run = async () => {
  console.log('\n=== Update HubSpot Deal ===\n');

  const args = process.argv.slice(2);
  if (args.length < 1) {
    console.log('Usage: node src/examples/update-deal.js <dealId> [property=value ...]');
    console.log('\nExamples:');
    console.log('  node src/examples/update-deal.js 12345 amount=10000');
    console.log('  node src/examples/update-deal.js 12345 dealname="Updated Deal" amount=15000 dealstage=closedwon');
    process.exit(1);
  }

  const [dealId, ...propArgs] = args;
  const properties = {};

  for (const arg of propArgs) {
    const [key, value] = arg.split('=');
    if (key && value) {
      properties[key] = value;
    }
  }

  if (Object.keys(properties).length === 0) {
    console.error('Error: No properties provided. Use format: property=value');
    process.exit(1);
  }

  try {
    const updated = await hubSpotService.updateHubSpotDeal(dealId, properties);
    logger.success(`Deal ${dealId} updated successfully!`);
    logger.info('Updated properties:', updated.properties);
  } catch (error) {
    logger.error(`Failed to update deal: ${error.message}`);
    process.exit(1);
  }
};

run();
