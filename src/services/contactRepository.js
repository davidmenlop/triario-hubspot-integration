const hubSpotClient = require('../clients/hubSpotClient');
const { withRetry } = require('../utils/errorHandler');
const { validateContactPayload } = require('../utils/validators');

const CONTACTS_ENDPOINT = '/crm/v3/objects/contacts';
const CONTACT_SEARCH_ENDPOINT = '/crm/v3/objects/contacts/search';

const getAll = async (limit = 100, properties = []) => {
  return withRetry(async () => {
    const allContacts = [];
    let after = null;

    do {
      const params = { limit, properties: properties.join(',') };
      if (after) params.after = after;

      const response = await hubSpotClient.get(CONTACTS_ENDPOINT, { params });
      allContacts.push(...response.data.results);
      after = response.data.paging?.next?.after || null;
    } while (after);

    return allContacts;
  }, 'getAllContacts');
};

const getPage = async (limit = 10, after = null, properties = []) => {
  return withRetry(async () => {
    const params = { limit, properties: properties.join(',') };
    if (after) params.after = after;

    const response = await hubSpotClient.get(CONTACTS_ENDPOINT, { params });
    return {
      results: response.data.results,
      paging: response.data.paging || null,
    };
  }, 'getContactsPage');
};

const getById = async (contactId, properties = []) => {
  return withRetry(async () => {
    const response = await hubSpotClient.get(`${CONTACTS_ENDPOINT}/${contactId}`, {
      params: { properties: properties.join(',') },
    });
    return response.data;
  }, `getContactById(${contactId})`);
};

const create = async (properties) => {
  validateContactPayload(properties);
  return withRetry(async () => {
    const response = await hubSpotClient.post(CONTACTS_ENDPOINT, { properties });
    return response.data;
  }, 'createContact');
};

const update = async (contactId, properties) => {
  return withRetry(async () => {
    const response = await hubSpotClient.patch(`${CONTACTS_ENDPOINT}/${contactId}`, { properties });
    return response.data;
  }, `updateContact(${contactId})`);
};

const remove = async (contactId) => {
  return withRetry(async () => {
    await hubSpotClient.delete(`${CONTACTS_ENDPOINT}/${contactId}`);
    return { id: contactId, deleted: true };
  }, `deleteContact(${contactId})`);
};

const searchByEmail = async (email) => {
  return withRetry(async () => {
    const response = await hubSpotClient.post(CONTACT_SEARCH_ENDPOINT, {
      filterGroups: [{ filters: [{ propertyName: 'email', operator: 'EQ', value: email }] }],
      limit: 1,
    });
    return response.data.results.length > 0 ? response.data.results[0] : null;
  }, `searchContactByEmail(${email})`);
};

module.exports = { getAll, getPage, getById, create, update, remove, searchByEmail };
