const { describe, it, mock, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert');
const hubSpotClient = require('../../../src/clients/hubSpotClient');
const dealRepository = require('../../../src/services/dealRepository');

describe('Services: DealRepository', () => {
  let getMock, postMock, patchMock, deleteMock;

  beforeEach(() => {
    getMock = mock.method(hubSpotClient, 'get');
    postMock = mock.method(hubSpotClient, 'post');
    patchMock = mock.method(hubSpotClient, 'patch');
    deleteMock = mock.method(hubSpotClient, 'delete');
  });

  afterEach(() => {
    mock.restoreAll();
  });

  describe('getAll', () => {
    it('should fetch all deals with pagination', async () => {
      getMock.mock.mockImplementation(async (url, config) => {
        if (!config.params.after) {
          return {
            data: {
              results: [{ id: '1', properties: { dealname: 'Deal 1' } }],
              paging: { next: { after: '1' } }
            }
          };
        } else {
          return {
            data: {
              results: [{ id: '2', properties: { dealname: 'Deal 2' } }],
              paging: null
            }
          };
        }
      });

      const deals = await dealRepository.getAll(100, ['dealname']);
      assert.strictEqual(deals.length, 2);
      assert.strictEqual(deals[0].id, '1');
      assert.strictEqual(deals[1].id, '2');
    });

    it('should return empty array when no deals', async () => {
      getMock.mock.mockImplementation(async () => ({
        data: { results: [], paging: null }
      }));

      const deals = await dealRepository.getAll();
      assert.strictEqual(deals.length, 0);
    });
  });

  describe('getPage', () => {
    it('should fetch a page of deals', async () => {
      getMock.mock.mockImplementation(async () => ({
        data: {
          results: [
            { id: '1', properties: { dealname: 'Deal 1', amount: '1000' } },
            { id: '2', properties: { dealname: 'Deal 2', amount: '2000' } }
          ],
          paging: { next: { after: '2' } }
        }
      }));

      const result = await dealRepository.getPage(10, null, ['dealname', 'amount']);
      assert.strictEqual(result.results.length, 2);
      assert.ok(result.paging);
    });
  });

  describe('getById', () => {
    it('should fetch deal by ID', async () => {
      const mockDeal = { id: '123', properties: { dealname: 'Test Deal', amount: '5000' } };
      getMock.mock.mockImplementation(async () => ({ data: mockDeal }));

      const deal = await dealRepository.getById('123', ['dealname', 'amount']);
      assert.strictEqual(deal.id, '123');
      assert.strictEqual(deal.properties.dealname, 'Test Deal');
    });
  });

  describe('create', () => {
    it('should create a deal with valid properties', async () => {
      const mockResponse = { id: '456', properties: { dealname: 'New Deal', amount: '3000' } };
      postMock.mock.mockImplementation(async () => ({ data: mockResponse }));

      const result = await dealRepository.create({ 
        dealname: 'New Deal', 
        amount: '3000' 
      });
      assert.strictEqual(result.id, '456');
      assert.strictEqual(postMock.mock.calls.length, 1);
    });

    it('should throw error for deal without dealname', async () => {
      await assert.rejects(
        () => dealRepository.create({ amount: '5000' }),
        { message: /Missing required fields for deal: dealname/ }
      );
    });

    it('should throw error for deal without amount', async () => {
      await assert.rejects(
        () => dealRepository.create({ dealname: 'Test' }),
        { message: /Missing required fields for deal: amount/ }
      );
    });

    it('should add pipeline and dealstage from config if not provided', async () => {
      const mockResponse = { id: '789', properties: { dealname: 'Deal', amount: '1000' } };
      postMock.mock.mockImplementation(async (url, data) => {
        assert.ok(data.properties.pipeline);
        assert.ok(data.properties.dealstage);
        return { data: mockResponse };
      });

      await dealRepository.create({ dealname: 'Deal', amount: '1000' });
    });
  });

  describe('update', () => {
    it('should update a deal', async () => {
      const mockResponse = { id: '123', properties: { amount: '10000' } };
      patchMock.mock.mockImplementation(async () => ({ data: mockResponse }));

      const result = await dealRepository.update('123', { amount: '10000' });
      assert.strictEqual(result.properties.amount, '10000');
      assert.strictEqual(patchMock.mock.calls.length, 1);
    });
  });

  describe('remove', () => {
    it('should delete a deal', async () => {
      deleteMock.mock.mockImplementation(async () => ({}));

      const result = await dealRepository.remove('123');
      assert.deepStrictEqual(result, { id: '123', deleted: true });
      assert.strictEqual(deleteMock.mock.calls.length, 1);
    });
  });

  describe('searchByName', () => {
    it('should find deal by name', async () => {
      const mockDeal = { id: '789', properties: { dealname: 'Found Deal' } };
      postMock.mock.mockImplementation(async () => ({
        data: { results: [mockDeal] }
      }));

      const deal = await dealRepository.searchByName('Found Deal');
      assert.strictEqual(deal.id, '789');
    });

    it('should return null when deal not found', async () => {
      postMock.mock.mockImplementation(async () => ({
        data: { results: [] }
      }));

      const deal = await dealRepository.searchByName('Not Found Deal');
      assert.strictEqual(deal, null);
    });
  });
});
