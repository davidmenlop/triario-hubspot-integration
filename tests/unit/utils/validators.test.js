const { describe, it } = require('node:test');
const assert = require('node:assert');
const { 
  validateHubSpotPayload, 
  validateContactPayload, 
  validateDealPayload 
} = require('../../../src/utils/validators');

describe('Utils: Validators', () => {
  describe('validateHubSpotPayload', () => {
    it('should return true for valid payload with all required fields', () => {
      const payload = { email: 'test@example.com', firstname: 'John' };
      const result = validateHubSpotPayload(payload, ['email', 'firstname']);
      assert.strictEqual(result, true);
    });

    it('should throw error for null payload', () => {
      assert.throws(() => {
        validateHubSpotPayload(null, ['email'], 'test');
      }, {
        message: /Invalid payload for test/
      });
    });

    it('should throw error for non-object payload', () => {
      assert.throws(() => {
        validateHubSpotPayload('string', ['email'], 'test');
      }, {
        message: /Invalid payload for test/
      });
    });

    it('should throw error for missing required fields', () => {
      const payload = { email: 'test@example.com' };
      assert.throws(() => {
        validateHubSpotPayload(payload, ['email', 'firstname', 'lastname'], 'contact');
      }, {
        message: /Missing required fields for contact: firstname, lastname/
      });
    });

    it('should handle nested field paths', () => {
      const payload = { properties: { email: 'test@example.com' } };
      const result = validateHubSpotPayload(payload, ['properties.email']);
      assert.strictEqual(result, true);
    });

    it('should throw error for empty nested field', () => {
      const payload = { properties: { email: '' } };
      assert.throws(() => {
        validateHubSpotPayload(payload, ['properties.email'], 'contact');
      }, {
        message: /Missing required fields/
      });
    });

    it('should pass with empty required fields array', () => {
      const payload = { anything: 'value' };
      const result = validateHubSpotPayload(payload, []);
      assert.strictEqual(result, true);
    });
  });

  describe('validateContactPayload', () => {
    it('should validate contact with email', () => {
      const result = validateContactPayload({ email: 'john@example.com' });
      assert.strictEqual(result, true);
    });

    it('should throw error for contact without email', () => {
      assert.throws(() => {
        validateContactPayload({ firstname: 'John' });
      }, {
        message: /Missing required fields for contact: email/
      });
    });

    it('should throw error for empty email', () => {
      assert.throws(() => {
        validateContactPayload({ email: '' });
      }, {
        message: /Missing required fields for contact: email/
      });
    });

    it('should validate contact with all properties', () => {
      const result = validateContactPayload({
        email: 'john@example.com',
        firstname: 'John',
        lastname: 'Doe',
        phone: '+1234567890'
      });
      assert.strictEqual(result, true);
    });
  });

  describe('validateDealPayload', () => {
    it('should validate deal with dealname and amount', () => {
      const result = validateDealPayload({ 
        dealname: 'Test Deal', 
        amount: '5000' 
      });
      assert.strictEqual(result, true);
    });

    it('should throw error for deal without dealname', () => {
      assert.throws(() => {
        validateDealPayload({ amount: '5000' });
      }, {
        message: /Missing required fields for deal: dealname/
      });
    });

    it('should throw error for deal without amount', () => {
      assert.throws(() => {
        validateDealPayload({ dealname: 'Test Deal' });
      }, {
        message: /Missing required fields for deal: amount/
      });
    });

    it('should throw error for deal with empty dealname', () => {
      assert.throws(() => {
        validateDealPayload({ dealname: '', amount: '5000' });
      }, {
        message: /Missing required fields for deal: dealname/
      });
    });

    it('should validate deal with all properties', () => {
      const result = validateDealPayload({
        dealname: 'Enterprise Deal',
        amount: '25000',
        pipeline: 'default',
        dealstage: 'appointmentscheduled'
      });
      assert.strictEqual(result, true);
    });
  });
});
