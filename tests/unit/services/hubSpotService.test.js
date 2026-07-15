const { describe, it, mock, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert');
const hubSpotClient = require('../../../src/clients/hubSpotClient');
const hubSpotService = require('../../../src/services/hubSpotService');

describe('Services: HubSpotService', () => {
  let getMock, postMock, patchMock, deleteMock, putMock;

  beforeEach(() => {
    getMock = mock.method(hubSpotClient, 'get');
    postMock = mock.method(hubSpotClient, 'post');
    patchMock = mock.method(hubSpotClient, 'patch');
    deleteMock = mock.method(hubSpotClient, 'delete');
    putMock = mock.method(hubSpotClient, 'put');
  });

  afterEach(() => {
    mock.restoreAll();
  });

  describe('getHubSpotContactNames', () => {
    it('should return array of full names', async () => {
      getMock.mock.mockImplementation(async () => ({
        data: {
          results: [
            { id: '1', properties: { firstname: 'John', lastname: 'Doe' } },
            { id: '2', properties: { firstname: 'Jane', lastname: 'Smith' } },
            { id: '3', properties: { firstname: '', lastname: '' } }
          ],
          paging: null
        }
      }));

      const names = await hubSpotService.getHubSpotContactNames();
      assert.strictEqual(names.length, 3);
      assert.strictEqual(names[0], 'John Doe');
      assert.strictEqual(names[1], 'Jane Smith');
      assert.strictEqual(names[2], '(No name)');
    });

    it('should handle contacts with only firstname', async () => {
      getMock.mock.mockImplementation(async () => ({
        data: {
          results: [
            { id: '1', properties: { firstname: 'John', lastname: '' } }
          ],
          paging: null
        }
      }));

      const names = await hubSpotService.getHubSpotContactNames();
      assert.strictEqual(names[0], 'John');
    });

    it('should handle contacts with only lastname', async () => {
      getMock.mock.mockImplementation(async () => ({
        data: {
          results: [
            { id: '1', properties: { firstname: '', lastname: 'Doe' } }
          ],
          paging: null
        }
      }));

      const names = await hubSpotService.getHubSpotContactNames();
      assert.strictEqual(names[0], 'Doe');
    });
  });

  describe('getHubSpotContacts', () => {
    it('should return paginated contacts', async () => {
      getMock.mock.mockImplementation(async () => ({
        data: {
          results: [
            { id: '1', properties: { email: 'a@test.com' } },
            { id: '2', properties: { email: 'b@test.com' } }
          ],
          paging: { next: { after: '2' } }
        }
      }));

      const result = await hubSpotService.getHubSpotContacts(10, null);
      assert.strictEqual(result.results.length, 2);
      assert.ok(result.paging);
    });
  });

  describe('createHubSpotContact', () => {
    it('should create a contact', async () => {
      const mockResponse = { id: '123', properties: { email: 'new@test.com' } };
      postMock.mock.mockImplementation(async () => ({ data: mockResponse }));

      const result = await hubSpotService.createHubSpotContact({ email: 'new@test.com' });
      assert.strictEqual(result.id, '123');
    });
  });

  describe('updateHubSpotContact', () => {
    it('should update a contact', async () => {
      const mockResponse = { id: '123', properties: { firstname: 'Updated' } };
      patchMock.mock.mockImplementation(async () => ({ data: mockResponse }));

      const result = await hubSpotService.updateHubSpotContact('123', { firstname: 'Updated' });
      assert.strictEqual(result.properties.firstname, 'Updated');
    });
  });

  describe('deleteHubSpotContact', () => {
    it('should delete a contact', async () => {
      deleteMock.mock.mockImplementation(async () => ({}));

      const result = await hubSpotService.deleteHubSpotContact('123');
      assert.deepStrictEqual(result, { id: '123', deleted: true });
    });
  });

  describe('getHubSpotDeals', () => {
    it('should return paginated deals', async () => {
      getMock.mock.mockImplementation(async () => ({
        data: {
          results: [
            { id: '1', properties: { dealname: 'Deal 1' } }
          ],
          paging: { next: { after: '1' } }
        }
      }));

      const result = await hubSpotService.getHubSpotDeals(10, null);
      assert.strictEqual(result.results.length, 1);
      assert.ok(result.paging);
    });
  });

  describe('createHubSpotDeal', () => {
    it('should create a deal', async () => {
      const mockResponse = { id: '456', properties: { dealname: 'New Deal', amount: '5000' } };
      postMock.mock.mockImplementation(async () => ({ data: mockResponse }));

      const result = await hubSpotService.createHubSpotDeal('New Deal', 5000);
      assert.strictEqual(result.id, '456');
    });
  });

  describe('updateHubSpotDeal', () => {
    it('should update a deal', async () => {
      const mockResponse = { id: '456', properties: { amount: '10000' } };
      patchMock.mock.mockImplementation(async () => ({ data: mockResponse }));

      const result = await hubSpotService.updateHubSpotDeal('456', { amount: '10000' });
      assert.strictEqual(result.properties.amount, '10000');
    });
  });

  describe('deleteHubSpotDeal', () => {
    it('should delete a deal', async () => {
      deleteMock.mock.mockImplementation(async () => ({}));

      const result = await hubSpotService.deleteHubSpotDeal('456');
      assert.deepStrictEqual(result, { id: '456', deleted: true });
    });
  });

  describe('associateContactToDeal', () => {
    it('should associate contact to deal', async () => {
      const mockResponse = {
        status: 'COMPLETE',
        results: [
          { from: { id: '123' }, to: { id: '456' }, type: 'contact_to_deal' }
        ]
      };
      postMock.mock.mockImplementation(async () => ({ data: mockResponse }));

      const result = await hubSpotService.associateContactToDeal('123', '456');
      assert.strictEqual(result.status, 'COMPLETE');
      assert.strictEqual(postMock.mock.calls.length, 1);
      
      const callArgs = postMock.mock.calls[0].arguments;
      assert.strictEqual(callArgs[0], '/crm/v3/associations/contacts/deals/batch/create');
      assert.strictEqual(callArgs[1].inputs[0].from.id, '123');
      assert.strictEqual(callArgs[1].inputs[0].to.id, '456');
    });
  });

  describe('syncContactsWithHubSpot', () => {
    it('should create new contacts', async () => {
      postMock.mock.mockImplementation(async (url) => {
        if (url.includes('/search')) {
          return { data: { results: [] } };
        }
        return { data: { id: '999', properties: { email: 'new@test.com' } } };
      });

      const results = await hubSpotService.syncContactsWithHubSpot([
        { email: 'new@test.com', firstname: 'New' }
      ]);

      assert.strictEqual(results.created.length, 1);
      assert.strictEqual(results.updated.length, 0);
      assert.strictEqual(results.failed.length, 0);
    });

    it('should update existing contacts', async () => {
      postMock.mock.mockImplementation(async (url) => {
        if (url.includes('/search')) {
          return { data: { results: [{ id: '123', properties: { email: 'existing@test.com' } }] } };
        }
        return { data: { id: '123', properties: { email: 'existing@test.com' } } };
      });

      patchMock.mock.mockImplementation(async () => ({
        data: { id: '123', properties: { email: 'existing@test.com' } }
      }));

      const results = await hubSpotService.syncContactsWithHubSpot([
        { email: 'existing@test.com', firstname: 'Updated' }
      ]);

      assert.strictEqual(results.created.length, 0);
      assert.strictEqual(results.updated.length, 1);
      assert.strictEqual(results.failed.length, 0);
    });

    it('should track failed contacts', async () => {
      postMock.mock.mockImplementation(async (url) => {
        if (url.includes('/search')) {
          return { data: { results: [] } };
        }
        throw new Error('API Error');
      });

      const results = await hubSpotService.syncContactsWithHubSpot([
        { email: 'fail@test.com' }
      ]);

      assert.strictEqual(results.failed.length, 1);
      assert.strictEqual(results.failed[0].email, 'fail@test.com');
    });
  });

  describe('syncDealsWithHubSpot', () => {
    it('should create new deals', async () => {
      postMock.mock.mockImplementation(async (url) => {
        if (url.includes('/search')) {
          return { data: { results: [] } };
        }
        return { data: { id: '999', properties: { dealname: 'New Deal' } } };
      });

      const results = await hubSpotService.syncDealsWithHubSpot([
        { dealname: 'New Deal', amount: '5000' }
      ]);

      assert.strictEqual(results.created.length, 1);
      assert.strictEqual(results.updated.length, 0);
      assert.strictEqual(results.failed.length, 0);
    });

    it('should update existing deals', async () => {
      postMock.mock.mockImplementation(async (url) => {
        if (url.includes('/search')) {
          return { data: { results: [{ id: '456', properties: { dealname: 'Existing Deal' } }] } };
        }
        return { data: { id: '456', properties: { dealname: 'Existing Deal' } } };
      });

      patchMock.mock.mockImplementation(async () => ({
        data: { id: '456', properties: { dealname: 'Existing Deal' } }
      }));

      const results = await hubSpotService.syncDealsWithHubSpot([
        { dealname: 'Existing Deal', amount: '10000' }
      ]);

      assert.strictEqual(results.created.length, 0);
      assert.strictEqual(results.updated.length, 1);
      assert.strictEqual(results.failed.length, 0);
    });
  });
});
