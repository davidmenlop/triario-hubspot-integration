const simulateAsyncOperation = (data, callback) => {
  setTimeout(() => {
    const result = {
      timestamp: new Date().toISOString(),
      data,
      status: 'completed',
    };
    callback(null, result);
  }, 1000);
};

if (require.main === module) {
  console.log('--- Section 1.1: Asynchrony and Callbacks ---');
  console.log('Starting async operation with callback...');

  simulateAsyncOperation({ message: 'Hello from callback pattern' }, (error, result) => {
    if (error) {
      console.error('Error:', error);
      return;
    }
    console.log('Callback result:', JSON.stringify(result, null, 2));
  });

  console.log('This line executes before the callback completes (non-blocking).');
}

module.exports = { simulateAsyncOperation };
