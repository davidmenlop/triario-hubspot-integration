const { describe, it } = require('node:test');
const assert = require('node:assert');
const { HubSpotApiError, handleHubSpotErrors } = require('../../../src/utils/errorHandler');

describe('Utils: ErrorHandler', () => {
  describe('HubSpotApiError', () => {
    it('should create error with all properties', () => {
      const error = new HubSpotApiError('Test error', 400, '/api/test', { detail: 'bad request' });
      
      assert.strictEqual(error.message, 'Test error');
      assert.strictEqual(error.statusCode, 400);
      assert.strictEqual(error.endpoint, '/api/test');
      assert.deepStrictEqual(error.responseBody, { detail: 'bad request' });
      assert.strictEqual(error.name, 'HubSpotApiError');
    });

    it('should be an instance of Error', () => {
      const error = new HubSpotApiError('Test', 500, '/api', null);
      assert.ok(error instanceof Error);
    });
  });

  describe('handleHubSpotErrors', () => {
    it('should handle network errors (no response)', async () => {
      const error = new Error('Network timeout');
      
      await assert.rejects(
        () => handleHubSpotErrors(error, 'testOperation'),
        (err) => {
          assert.ok(err instanceof HubSpotApiError);
          assert.strictEqual(err.statusCode, 0);
          assert.ok(err.message.includes('Network error'));
          return true;
        }
      );
    });

    it('should handle 401 authentication errors', async () => {
      const error = {
        response: {
          status: 401,
          data: { message: 'Invalid token' },
          config: { url: '/crm/v3/objects/contacts' }
        }
      };
      
      await assert.rejects(
        () => handleHubSpotErrors(error, 'getContacts'),
        (err) => {
          assert.ok(err instanceof HubSpotApiError);
          assert.strictEqual(err.statusCode, 401);
          assert.ok(err.message.includes('Authentication failed'));
          return true;
        }
      );
    });

    it('should handle 403 forbidden errors', async () => {
      const error = {
        response: {
          status: 403,
          data: { message: 'Insufficient scopes' },
          config: { url: '/crm/v3/objects/deals' }
        }
      };
      
      await assert.rejects(
        () => handleHubSpotErrors(error),
        (err) => {
          assert.strictEqual(err.statusCode, 403);
          assert.ok(err.message.includes('Authentication failed'));
          return true;
        }
      );
    });

    it('should handle 400 validation errors', async () => {
      const error = {
        response: {
          status: 400,
          data: { message: 'Invalid email format' },
          config: { url: '/crm/v3/objects/contacts' }
        }
      };
      
      await assert.rejects(
        () => handleHubSpotErrors(error, 'createContact'),
        (err) => {
          assert.strictEqual(err.statusCode, 400);
          assert.ok(err.message.includes('Validation failed'));
          return true;
        }
      );
    });

    it('should handle 404 not found errors', async () => {
      const error = {
        response: {
          status: 404,
          data: { message: 'Contact not found' },
          config: { url: '/crm/v3/objects/contacts/999' }
        }
      };
      
      await assert.rejects(
        () => handleHubSpotErrors(error),
        (err) => {
          assert.strictEqual(err.statusCode, 404);
          return true;
        }
      );
    });

    it('should handle 429 rate limit errors', async () => {
      const error = {
        response: {
          status: 429,
          data: { message: 'Rate limit exceeded' },
          headers: { 'retry-after': '5' },
          config: { url: '/crm/v3/objects/contacts' }
        }
      };
      
      await assert.rejects(
        () => handleHubSpotErrors(error, 'listContacts'),
        (err) => {
          assert.strictEqual(err.statusCode, 429);
          assert.ok(err.message.includes('Rate limited'));
          return true;
        }
      );
    });

    it('should handle 500 server errors', async () => {
      const error = {
        response: {
          status: 500,
          data: { message: 'Internal server error' },
          config: { url: '/crm/v3/objects/contacts' }
        }
      };
      
      await assert.rejects(
        () => handleHubSpotErrors(error),
        (err) => {
          assert.strictEqual(err.statusCode, 500);
          assert.ok(err.message.includes('Server error'));
          return true;
        }
      );
    });

    it('should handle 503 service unavailable errors', async () => {
      const error = {
        response: {
          status: 503,
          data: { message: 'Service temporarily unavailable' },
          config: { url: '/crm/v3/objects/contacts' }
        }
      };
      
      await assert.rejects(
        () => handleHubSpotErrors(error),
        (err) => {
          assert.strictEqual(err.statusCode, 503);
          return true;
        }
      );
    });

    it('should handle unexpected error codes', async () => {
      const error = {
        response: {
          status: 418,
          data: { message: "I'm a teapot" },
          config: { url: '/test' }
        }
      };
      
      await assert.rejects(
        () => handleHubSpotErrors(error),
        (err) => {
          assert.strictEqual(err.statusCode, 418);
          assert.ok(err.message.includes('Unexpected error'));
          return true;
        }
      );
    });

    it('should include endpoint in error', async () => {
      const error = {
        response: {
          status: 400,
          data: { message: 'Bad request' },
          config: { url: '/crm/v3/objects/contacts' }
        }
      };
      
      await assert.rejects(
        () => handleHubSpotErrors(error),
        (err) => {
          assert.strictEqual(err.endpoint, '/crm/v3/objects/contacts');
          return true;
        }
      );
    });

    it('should include response body in error', async () => {
      const error = {
        response: {
          status: 400,
          data: { message: 'Bad request', errors: [{ field: 'email' }] },
          config: { url: '/test' }
        }
      };
      
      await assert.rejects(
        () => handleHubSpotErrors(error),
        (err) => {
          assert.deepStrictEqual(err.responseBody, { 
            message: 'Bad request', 
            errors: [{ field: 'email' }] 
          });
          return true;
        }
      );
    });
  });
});
