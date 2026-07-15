const { describe, it } = require('node:test');
const assert = require('node:assert');
const { sanitize } = require('../../../src/utils/logger');

describe('Utils: Logger', () => {
  describe('sanitize', () => {
    it('should redact token fields', () => {
      const obj = { token: 'secret123', data: 'public' };
      const result = sanitize(obj);
      assert.strictEqual(result.token, '[REDACTED]');
      assert.strictEqual(result.data, 'public');
    });

    it('should redact authorization fields', () => {
      const obj = { authorization: 'Bearer xyz', name: 'test' };
      const result = sanitize(obj);
      assert.strictEqual(result.authorization, '[REDACTED]');
      assert.strictEqual(result.name, 'test');
    });

    it('should redact api_key fields', () => {
      const obj = { api_key: 'key123', endpoint: '/api' };
      const result = sanitize(obj);
      assert.strictEqual(result.api_key, '[REDACTED]');
      assert.strictEqual(result.endpoint, '/api');
    });

    it('should redact fields containing sensitive keywords', () => {
      const obj = { 
        access_token: 'abc', 
        secret_value: 'xyz',
        user_password: 'pass',
        public_data: 'visible'
      };
      const result = sanitize(obj);
      assert.strictEqual(result.access_token, '[REDACTED]');
      assert.strictEqual(result.secret_value, '[REDACTED]');
      assert.strictEqual(result.user_password, '[REDACTED]');
      assert.strictEqual(result.public_data, 'visible');
    });

    it('should handle nested objects', () => {
      const obj = {
        user: { name: 'John', token: 'secret' },
        config: { apiKey: 'key123' }
      };
      const result = sanitize(obj);
      assert.strictEqual(result.user.name, 'John');
      assert.strictEqual(result.user.token, '[REDACTED]');
      assert.strictEqual(result.config.apiKey, '[REDACTED]');
    });

    it('should handle arrays', () => {
      const obj = {
        items: [
          { name: 'Item 1', token: 'secret1' },
          { name: 'Item 2', token: 'secret2' }
        ]
      };
      const result = sanitize(obj);
      assert.strictEqual(result.items[0].name, 'Item 1');
      assert.strictEqual(result.items[0].token, '[REDACTED]');
      assert.strictEqual(result.items[1].token, '[REDACTED]');
    });

    it('should return null/undefined as-is', () => {
      assert.strictEqual(sanitize(null), null);
      assert.strictEqual(sanitize(undefined), undefined);
    });

    it('should return primitives as-is', () => {
      assert.strictEqual(sanitize('string'), 'string');
      assert.strictEqual(sanitize(123), 123);
      assert.strictEqual(sanitize(true), true);
    });

    it('should not modify original object', () => {
      const original = { token: 'secret', data: 'public' };
      const result = sanitize(original);
      assert.strictEqual(original.token, 'secret');
      assert.strictEqual(result.token, '[REDACTED]');
    });
  });
});
