const { describe, it } = require('node:test');
const assert = require('node:assert');
const { Readable, Transform, Writable } = require('stream');

describe('Section 1.4: Streams', () => {
  it('should transform data to uppercase through stream pipeline', async () => {
    const sourceData = 'hello world';
    const readable = Readable.from(sourceData);
    
    const uppercaseTransform = new Transform({
      transform(chunk, encoding, callback) {
        callback(null, chunk.toString().toUpperCase());
      },
    });

    const chunks = [];
    const writable = new Writable({
      write(chunk, encoding, callback) {
        chunks.push(chunk.toString());
        callback();
      },
    });

    await new Promise((resolve, reject) => {
      readable
        .pipe(uppercaseTransform)
        .pipe(writable)
        .on('finish', resolve)
        .on('error', reject);
    });

    const result = chunks.join('');
    assert.strictEqual(result, 'HELLO WORLD');
  });

  it('should handle empty input', async () => {
    const readable = Readable.from('');
    
    const uppercaseTransform = new Transform({
      transform(chunk, encoding, callback) {
        callback(null, chunk.toString().toUpperCase());
      },
    });

    const chunks = [];
    const writable = new Writable({
      write(chunk, encoding, callback) {
        chunks.push(chunk.toString());
        callback();
      },
    });

    await new Promise((resolve, reject) => {
      readable
        .pipe(uppercaseTransform)
        .pipe(writable)
        .on('finish', resolve)
        .on('error', reject);
    });

    const result = chunks.join('');
    assert.strictEqual(result, '');
  });

  it('should handle special characters', async () => {
    const sourceData = 'hello! @world# 123';
    const readable = Readable.from(sourceData);
    
    const uppercaseTransform = new Transform({
      transform(chunk, encoding, callback) {
        callback(null, chunk.toString().toUpperCase());
      },
    });

    const chunks = [];
    const writable = new Writable({
      write(chunk, encoding, callback) {
        chunks.push(chunk.toString());
        callback();
      },
    });

    await new Promise((resolve, reject) => {
      readable
        .pipe(uppercaseTransform)
        .pipe(writable)
        .on('finish', resolve)
        .on('error', reject);
    });

    const result = chunks.join('');
    assert.strictEqual(result, 'HELLO! @WORLD# 123');
  });

  it('should process data in chunks', async () => {
    const largeData = 'a'.repeat(10000);
    const readable = Readable.from(largeData);
    
    let chunkCount = 0;
    const uppercaseTransform = new Transform({
      transform(chunk, encoding, callback) {
        chunkCount++;
        callback(null, chunk.toString().toUpperCase());
      },
    });

    const chunks = [];
    const writable = new Writable({
      write(chunk, encoding, callback) {
        chunks.push(chunk.toString());
        callback();
      },
    });

    await new Promise((resolve, reject) => {
      readable
        .pipe(uppercaseTransform)
        .pipe(writable)
        .on('finish', resolve)
        .on('error', reject);
    });

    const result = chunks.join('');
    assert.strictEqual(result.length, 10000);
    assert.ok(chunkCount > 0, 'Should process at least one chunk');
  });
});
