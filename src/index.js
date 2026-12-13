const { run } = require('@cycle/run');
const { makeDOMDriver } = require('@cycle/dom');
const app = require('./app');
const { makeSwapiDriver } = require('./swapi');

run(app, {
  DOM: makeDOMDriver('#app'),
  catalog: makeSwapiDriver((url) => fetch(url)),
});
