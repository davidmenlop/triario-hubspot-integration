const contactRepository = require('./contactRepository');
const dealRepository = require('./dealRepository');
const hubSpotClient = require('../clients/hubSpotClient');
const { withRetry } = require('../utils/errorHandler');
const logger = require('../utils/logger');

const getHubSpotContactNames = async () => {
  const contacts = await contactRepository.getAll(100, ['firstname', 'lastname']);
  return contacts.map((c) => {
    const first = c.properties.firstname || '';
    const last = c.properties.lastname || '';
    return `${first} ${last}`.trim() || '(No name)';
  });
};

const getHubSpotContacts = async (limit = 10, after = null) => {
  return contactRepository.getPage(limit, after, ['firstname', 'lastname', 'email', 'phone']);
};

const createHubSpotContact = async (properties) => {
  return contactRepository.create(properties);
};

const updateHubSpotContact = async (contactId, properties) => {
  return contactRepository.update(contactId, properties);
};

const deleteHubSpotContact = async (contactId) => {
  return contactRepository.remove(contactId);
};

const getHubSpotDeals = async (limit = 10, after = null) => {
  return dealRepository.getPage(limit, after, ['dealname', 'amount', 'hs_pipeline', 'hs_pipeline_stage']);
};

const createHubSpotDeal = async (dealName, amount, pipeline, stage) => {
  return dealRepository.create({
    dealname: dealName,
    amount: String(amount),
    pipeline: pipeline,
    dealstage: stage,
  });
};

const updateHubSpotDeal = async (dealId, properties) => {
  return dealRepository.update(dealId, properties);
};

const deleteHubSpotDeal = async (dealId) => {
  return dealRepository.remove(dealId);
};

const associateContactToDeal = async (contactId, dealId) => {
  return withRetry(async () => {
    const response = await hubSpotClient.post('/crm/v3/associations/contacts/deals/batch/create', {
      inputs: [{
        from: { id: contactId },
        to: { id: dealId },
        type: 'contact_to_deal'
      }]
    });
    return response.data;
  }, `associateContactToDeal(${contactId}, ${dealId})`);
};

const syncContactsWithHubSpot = async (contacts) => {
  const results = { created: [], updated: [], failed: [] };

  for (const contact of contacts) {
    try {
      const existing = await contactRepository.searchByEmail(contact.email);
      if (existing) {
        const updated = await contactRepository.update(existing.id, contact);
        results.updated.push({ id: updated.id, email: contact.email });
        logger.info(`Contact updated: ${contact.email}`);
      } else {
        const created = await contactRepository.create(contact);
        results.created.push({ id: created.id, email: contact.email });
        logger.info(`Contact created: ${contact.email}`);
      }
    } catch (error) {
      results.failed.push({ email: contact.email, error: error.message });
      logger.error(`Failed to sync contact ${contact.email}: ${error.message}`);
    }
  }

  return results;
};

const syncDealsWithHubSpot = async (deals) => {
  const results = { created: [], updated: [], failed: [] };

  for (const deal of deals) {
    try {
      const existing = await dealRepository.searchByName(deal.dealname);
      if (existing) {
        const updated = await dealRepository.update(existing.id, deal);
        results.updated.push({ id: updated.id, dealname: deal.dealname });
        logger.info(`Deal updated: ${deal.dealname}`);
      } else {
        const created = await dealRepository.create(deal);
        results.created.push({ id: created.id, dealname: deal.dealname });
        logger.info(`Deal created: ${deal.dealname}`);
      }
    } catch (error) {
      results.failed.push({ dealname: deal.dealname, error: error.message });
      logger.error(`Failed to sync deal ${deal.dealname}: ${error.message}`);
    }
  }

  return results;
};

module.exports = {
  getHubSpotContactNames,
  getHubSpotContacts,
  createHubSpotContact,
  updateHubSpotContact,
  deleteHubSpotContact,
  getHubSpotDeals,
  createHubSpotDeal,
  updateHubSpotDeal,
  deleteHubSpotDeal,
  associateContactToDeal,
  syncContactsWithHubSpot,
  syncDealsWithHubSpot,
};
