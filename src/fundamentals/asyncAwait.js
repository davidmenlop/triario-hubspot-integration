const { simulateAsyncOperation } = require('./callbacks');

const simulateAsyncAsPromise = (data) => {
  return new Promise((resolve, reject) => {
    simulateAsyncOperation(data, (error, result) => {
      if (error) {
        reject(error);
      } else {
        resolve(result);
      }
    });
  });
};

const runAsyncAwait = async () => {
  console.log('--- Section 1.2: Promises and Async/Await ---');
  console.log('Starting async operation with async/await...');

  try {
    const result = await simulateAsyncAsPromise({ message: 'Hello from async/await pattern' });
    console.log('Async/await result:', JSON.stringify(result, null, 2));
  } catch (error) {
    console.error('Error caught:', error);
  }

  console.log('This line executes after the await completes.');
};

runAsyncAwait();

module.exports = { simulateAsyncAsPromise, runAsyncAwait };
