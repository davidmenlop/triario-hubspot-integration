const hubSpotService = require('../services/hubSpotService');
const logger = require('../utils/logger');

const run = async () => {
  console.log('\n=== Create HubSpot Contact ===\n');

  const contactProperties = {
    email: `test.contact.${Date.now()}@example.com`,
    firstname: 'Test',
    lastname: 'Contact',
    phone: '+1234567890',
  };

  try {
    const created = await hubSpotService.createHubSpotContact(contactProperties);
    logger.success('Contact created successfully!');
    logger.info('Contact ID:', created.id);
    logger.info('Properties:', created.properties);
  } catch (error) {
    logger.error(`Failed to create contact: ${error.message}`);
    process.exit(1);
  }
};

run();
