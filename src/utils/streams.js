const { Readable, Transform } = require('stream');

console.log('--- Section 1.4: Streams ---');

const sourceData = 'hello world from hubspot integration streams example';

const readable = Readable.from(sourceData);

const uppercaseTransform = new Transform({
  transform(chunk, encoding, callback) {
    callback(null, chunk.toString().toUpperCase());
  },
});

console.log('Original:', sourceData);
console.log('Transformed (via stream):');

const pipeline = readable.pipe(uppercaseTransform).pipe(process.stdout);

pipeline.on('finish', () => {
  process.stdout.write('\n');
  process.exit(0);
});

pipeline.on('error', (err) => {
  console.error('Stream error:', err);
  process.exit(1);
});
