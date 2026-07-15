const { describe, it } = require('node:test');
const assert = require('node:assert');
const { simulateAsyncOperation } = require('../../../src/fundamentals/callbacks');

describe('Section 1.1: Callbacks', () => {
  it('should execute callback with result after delay', (_, done) => {
    const testData = { message: 'test' };
    
    simulateAsyncOperation(testData, (error, result) => {
      assert.strictEqual(error, null);
      assert.ok(result);
      assert.strictEqual(result.data.message, 'test');
      assert.strictEqual(result.status, 'completed');
      assert.ok(result.timestamp);
      done();
    });
  });

  it('should include timestamp in result', (_, done) => {
    simulateAsyncOperation({ value: 1 }, (error, result) => {
      assert.ok(result.timestamp);
      const timestamp = new Date(result.timestamp);
      assert.ok(!isNaN(timestamp.getTime()));
      done();
    });
  });

  it('should pass data through to result', (_, done) => {
    const complexData = { nested: { value: 42 }, array: [1, 2, 3] };
    
    simulateAsyncOperation(complexData, (error, result) => {
      assert.deepStrictEqual(result.data, complexData);
      done();
    });
  });
});
