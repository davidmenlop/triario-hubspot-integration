const { describe, it } = require('node:test');
const assert = require('node:assert');
const { sumArray } = require('../../../src/fundamentals/utils_module');

describe('Section 1.3: Modules and CommonJS', () => {
  it('should sum an array of positive numbers', () => {
    const result = sumArray([1, 2, 3, 4, 5]);
    assert.strictEqual(result, 15);
  });

  it('should return 0 for empty array', () => {
    const result = sumArray([]);
    assert.strictEqual(result, 0);
  });

  it('should handle negative numbers', () => {
    const result = sumArray([-1, -2, -3]);
    assert.strictEqual(result, -6);
  });

  it('should handle mixed positive and negative numbers', () => {
    const result = sumArray([10, -5, 3, -2]);
    assert.strictEqual(result, 6);
  });

  it('should handle decimal numbers', () => {
    const result = sumArray([1.5, 2.5, 3.0]);
    assert.strictEqual(result, 7);
  });

  it('should throw TypeError for non-array input', () => {
    assert.throws(() => sumArray('not an array'), {
      name: 'TypeError',
      message: 'Input must be an array'
    });
  });

  it('should throw TypeError for null input', () => {
    assert.throws(() => sumArray(null), {
      name: 'TypeError',
      message: 'Input must be an array'
    });
  });

  it('should throw TypeError for array with non-numeric values', () => {
    assert.throws(() => sumArray([1, 'two', 3]), {
      name: 'TypeError',
      message: /Invalid number in array/
    });
  });

  it('should throw TypeError for array with NaN', () => {
    assert.throws(() => sumArray([1, NaN, 3]), {
      name: 'TypeError',
      message: /Invalid number in array/
    });
  });

  it('should handle single element array', () => {
    const result = sumArray([42]);
    assert.strictEqual(result, 42);
  });

  it('should handle large numbers', () => {
    const result = sumArray([1000000, 2000000, 3000000]);
    assert.strictEqual(result, 6000000);
  });
});
