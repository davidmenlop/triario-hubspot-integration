const { describe, it, mock, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert');
const hubSpotClient = require('../../../src/clients/hubSpotClient');
const contactRepository = require('../../../src/services/contactRepository');

describe('Services: ContactRepository', () => {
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
    it('should fetch all contacts with pagination', async () => {
      getMock.mock.mockImplementation(async (url, config) => {
        if (!config.params.after) {
          return {
            data: {
              results: [{ id: '1', properties: { email: 'a@test.com' } }],
              paging: { next: { after: '1' } }
            }
          };
        } else {
          return {
            data: {
              results: [{ id: '2', properties: { email: 'b@test.com' } }],
              paging: null
            }
          };
        }
      });

      const contacts = await contactRepository.getAll(100, ['email']);
      assert.strictEqual(contacts.length, 2);
      assert.strictEqual(contacts[0].id, '1');
      assert.strictEqual(contacts[1].id, '2');
    });

    it('should return empty array when no contacts', async () => {
      getMock.mock.mockImplementation(async () => ({
        data: { results: [], paging: null }
      }));

      const contacts = await contactRepository.getAll();
      assert.strictEqual(contacts.length, 0);
    });
  });

  describe('getPage', () => {
    it('should fetch a page of contacts', async () => {
      getMock.mock.mockImplementation(async () => ({
        data: {
          results: [
            { id: '1', properties: { email: 'a@test.com' } },
            { id: '2', properties: { email: 'b@test.com' } }
          ],
          paging: { next: { after: '2' } }
        }
      }));

      const result = await contactRepository.getPage(10, null, ['email']);
      assert.strictEqual(result.results.length, 2);
      assert.ok(result.paging);
      assert.strictEqual(result.paging.next.after, '2');
    });

    it('should handle last page without paging', async () => {
      getMock.mock.mockImplementation(async () => ({
        data: {
          results: [{ id: '1', properties: { email: 'a@test.com' } }],
          paging: null
        }
      }));

      const result = await contactRepository.getPage();
      assert.strictEqual(result.results.length, 1);
      assert.strictEqual(result.paging, null);
    });
  });

  describe('getById', () => {
    it('should fetch contact by ID', async () => {
      const mockContact = { id: '123', properties: { email: 'test@example.com' } };
      getMock.mock.mockImplementation(async () => ({ data: mockContact }));

      const contact = await contactRepository.getById('123', ['email']);
      assert.strictEqual(contact.id, '123');
      assert.strictEqual(contact.properties.email, 'test@example.com');
    });
  });

  describe('create', () => {
    it('should create a contact with valid properties', async () => {
      const mockResponse = { id: '456', properties: { email: 'new@test.com' } };
      postMock.mock.mockImplementation(async () => ({ data: mockResponse }));

      const result = await contactRepository.create({ email: 'new@test.com' });
      assert.strictEqual(result.id, '456');
      assert.strictEqual(postMock.mock.calls.length, 1);
    });

    it('should throw error for contact without email', async () => {
      await assert.rejects(
        () => contactRepository.create({ firstname: 'John' }),
        { message: /Missing required fields for contact: email/ }
      );
    });
  });

  describe('update', () => {
    it('should update a contact', async () => {
      const mockResponse = { id: '123', properties: { firstname: 'Updated' } };
      patchMock.mock.mockImplementation(async () => ({ data: mockResponse }));

      const result = await contactRepository.update('123', { firstname: 'Updated' });
      assert.strictEqual(result.properties.firstname, 'Updated');
      assert.strictEqual(patchMock.mock.calls.length, 1);
    });
  });

  describe('remove', () => {
    it('should delete a contact', async () => {
      deleteMock.mock.mockImplementation(async () => ({}));

      const result = await contactRepository.remove('123');
      assert.deepStrictEqual(result, { id: '123', deleted: true });
      assert.strictEqual(deleteMock.mock.calls.length, 1);
    });
  });

  describe('searchByEmail', () => {
    it('should find contact by email', async () => {
      const mockContact = { id: '789', properties: { email: 'found@test.com' } };
      postMock.mock.mockImplementation(async () => ({
        data: { results: [mockContact] }
      }));

      const contact = await contactRepository.searchByEmail('found@test.com');
      assert.strictEqual(contact.id, '789');
    });

    it('should return null when contact not found', async () => {
      postMock.mock.mockImplementation(async () => ({
        data: { results: [] }
      }));

      const contact = await contactRepository.searchByEmail('notfound@test.com');
      assert.strictEqual(contact, null);
    });
  });
});
