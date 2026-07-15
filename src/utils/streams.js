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

let output = '';
uppercaseTransform.on('data', (chunk) => {
  output += chunk.toString();
});

uppercaseTransform.on('end', () => {
  console.log(output);
});

readable.pipe(uppercaseTransform);
