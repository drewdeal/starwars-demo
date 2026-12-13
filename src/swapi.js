const xs = require('xstream').default;

function makeSwapiDriver() {
  return function swapiDriver() {
    return xs.of({ phase: 'idle' });
  };
}

module.exports = { makeSwapiDriver };
