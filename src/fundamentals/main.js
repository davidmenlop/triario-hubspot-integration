const { sumArray } = require('./utils_module');

console.log('--- Section 1.3: Modules and CommonJS ---');

const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const result = sumArray(numbers);

console.log(`Array: [${numbers.join(', ')}]`);
console.log(`Sum: ${result}`);

const emptyResult = sumArray([]);
console.log(`Empty array sum: ${emptyResult}`);

try {
  sumArray([1, 'two', 3]);
} catch (error) {
  console.log(`Error caught: ${error.message}`);
}
