const hubSpotService = require('../services/hubSpotService');
const logger = require('../utils/logger');

const run = async () => {
  console.log('\n=== Associate Contact to Deal ===\n');

  const args = process.argv.slice(2);
  if (args.length < 2) {
    console.log('Usage: node src/examples/associate-contact-deal.js <contactId> <dealId>');
    console.log('\nExample:');
    console.log('  node src/examples/associate-contact-deal.js 12345 67890');
    process.exit(1);
  }

  const [contactId, dealId] = args;

  try {
    const result = await hubSpotService.associateContactToDeal(contactId, dealId);
    logger.success(`Contact ${contactId} associated with Deal ${dealId}`);
    logger.info('Association result:', result);
  } catch (error) {
    logger.error(`Failed to associate: ${error.message}`);
    process.exit(1);
  }
};

run();
