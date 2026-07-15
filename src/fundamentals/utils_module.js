const sumArray = (numbers) => {
  if (!Array.isArray(numbers)) {
    throw new TypeError('Input must be an array');
  }
  return numbers.reduce((acc, num) => {
    if (typeof num !== 'number' || isNaN(num)) {
      throw new TypeError(`Invalid number in array: ${num}`);
    }
    return acc + num;
  }, 0);
};

module.exports = { sumArray };
