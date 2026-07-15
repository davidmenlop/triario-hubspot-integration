const { describe, it } = require('node:test');
const assert = require('node:assert');
const { simulateAsyncAsPromise } = require('../../../src/fundamentals/asyncAwait');

describe('Section 1.2: Promises and Async/Await', () => {
  it('should return a promise that resolves with result', async () => {
    const result = await simulateAsyncAsPromise({ message: 'promise test' });
    
    assert.ok(result);
    assert.strictEqual(result.data.message, 'promise test');
    assert.strictEqual(result.status, 'completed');
    assert.ok(result.timestamp);
  });

  it('should handle complex data structures', async () => {
    const complexData = { 
      users: [{ id: 1, name: 'John' }], 
      metadata: { count: 1 } 
    };
    
    const result = await simulateAsyncAsPromise(complexData);
    assert.deepStrictEqual(result.data, complexData);
  });

  it('should be awaitable multiple times', async () => {
    const results = await Promise.all([
      simulateAsyncAsPromise({ id: 1 }),
      simulateAsyncAsPromise({ id: 2 }),
      simulateAsyncAsPromise({ id: 3 })
    ]);
    
    assert.strictEqual(results.length, 3);
    results.forEach((result, index) => {
      assert.strictEqual(result.data.id, index + 1);
    });
  });
});
