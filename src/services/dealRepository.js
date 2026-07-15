const hubSpotClient = require('../clients/hubSpotClient');
const { withRetry } = require('../utils/errorHandler');
const { validateDealPayload } = require('../utils/validators');
const config = require('../config');

const DEALS_ENDPOINT = '/crm/v3/objects/deals';
const DEAL_SEARCH_ENDPOINT = '/crm/v3/objects/deals/search';

const getAll = async (limit = 100, properties = []) => {
  return withRetry(async () => {
    const allDeals = [];
    let after = null;

    do {
      const params = { limit, properties: properties.join(',') };
      if (after) params.after = after;

      const response = await hubSpotClient.get(DEALS_ENDPOINT, { params });
      allDeals.push(...response.data.results);
      after = response.data.paging?.next?.after || null;
    } while (after);

    return allDeals;
  }, 'getAllDeals');
};

const getPage = async (limit = 10, after = null, properties = []) => {
  return withRetry(async () => {
    const params = { limit, properties: properties.join(',') };
    if (after) params.after = after;

    const response = await hubSpotClient.get(DEALS_ENDPOINT, { params });
    return {
      results: response.data.results,
      paging: response.data.paging || null,
    };
  }, 'getDealsPage');
};

const getById = async (dealId, properties = []) => {
  return withRetry(async () => {
    const response = await hubSpotClient.get(`${DEALS_ENDPOINT}/${dealId}`, {
      params: { properties: properties.join(',') },
    });
    return response.data;
  }, `getDealById(${dealId})`);
};

const create = async (properties) => {
  validateDealPayload(properties);
  const fullProperties = {
    ...properties,
    pipeline: properties.pipeline || config.hubspot.pipelineId,
    dealstage: properties.dealstage || config.hubspot.stageId,
  };
  return withRetry(async () => {
    const response = await hubSpotClient.post(DEALS_ENDPOINT, { properties: fullProperties });
    return response.data;
  }, 'createDeal');
};

const update = async (dealId, properties) => {
  return withRetry(async () => {
    const response = await hubSpotClient.patch(`${DEALS_ENDPOINT}/${dealId}`, { properties });
    return response.data;
  }, `updateDeal(${dealId})`);
};

const remove = async (dealId) => {
  return withRetry(async () => {
    await hubSpotClient.delete(`${DEALS_ENDPOINT}/${dealId}`);
    return { id: dealId, deleted: true };
  }, `deleteDeal(${dealId})`);
};

const searchByName = async (dealName) => {
  return withRetry(async () => {
    const response = await hubSpotClient.post(DEAL_SEARCH_ENDPOINT, {
      filterGroups: [{ filters: [{ propertyName: 'dealname', operator: 'EQ', value: dealName }] }],
      limit: 1,
    });
    return response.data.results.length > 0 ? response.data.results[0] : null;
  }, `searchDealByName(${dealName})`);
};

module.exports = { getAll, getPage, getById, create, update, remove, searchByName };
