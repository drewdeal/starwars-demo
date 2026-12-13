const test = require('node:test');
const assert = require('node:assert/strict');
const xs = require('xstream').default;
const { mockDOMSource } = require('@cycle/dom');
const app = require('../../src/app');
const view = require('../../src/view');

test('view renders the datapad title', () => {
  const tree = view({
    phase: 'idle',
    query: '',
    people: [],
    profile: null,
    statusText: '',
    noMatch: false,
  });
  assert.match(JSON.stringify(tree), /Datapad/);
  assert.equal(tree.data.attrs['data-phase'], 'idle');
});

test('app exposes DOM and catalog sinks', () => {
  const sinks = app({
    DOM: mockDOMSource({}),
    catalog: xs.of({ phase: 'idle' }),
  });
  assert.equal(typeof sinks.DOM.addListener, 'function');
  assert.equal(typeof sinks.catalog.addListener, 'function');
});
