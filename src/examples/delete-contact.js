const hubSpotService = require('../services/hubSpotService');
const logger = require('../utils/logger');

const run = async () => {
  console.log('\n=== Delete HubSpot Contact ===\n');

  const args = process.argv.slice(2);
  if (args.length < 1) {
    console.log('Usage: node src/examples/delete-contact.js <contactId>');
    console.log('\nExample:');
    console.log('  node src/examples/delete-contact.js 12345');
    process.exit(1);
  }

  const [contactId] = args;

  try {
    const result = await hubSpotService.deleteHubSpotContact(contactId);
    logger.success(`Contact ${contactId} deleted successfully!`);
    logger.info('Result:', result);
  } catch (error) {
    logger.error(`Failed to delete contact: ${error.message}`);
    process.exit(1);
  }
};

run();
