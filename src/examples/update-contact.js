const hubSpotService = require('../services/hubSpotService');
const logger = require('../utils/logger');

const run = async () => {
  console.log('\n=== Update HubSpot Contact ===\n');

  const args = process.argv.slice(2);
  if (args.length < 1) {
    console.log('Usage: node src/examples/update-contact.js <contactId> [property=value ...]');
    console.log('\nExamples:');
    console.log('  node src/examples/update-contact.js 12345 firstname=John lastname=Doe');
    console.log('  node src/examples/update-contact.js 12345 email=newemail@example.com phone=+1234567890');
    process.exit(1);
  }

  const [contactId, ...propArgs] = args;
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
    const updated = await hubSpotService.updateHubSpotContact(contactId, properties);
    logger.success(`Contact ${contactId} updated successfully!`);
    logger.info('Updated properties:', updated.properties);
  } catch (error) {
    logger.error(`Failed to update contact: ${error.message}`);
    process.exit(1);
  }
};

run();
