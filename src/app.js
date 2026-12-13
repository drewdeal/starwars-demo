const xs = require('xstream').default;
const intent = require('./intent');
const model = require('./model');
const view = require('./view');

function app(sources) {
  const actions = intent(sources.DOM);
  const catalog$ = actions.retry$.mapTo({ type: 'load' }).startWith({ type: 'load' });
  const state$ = model(actions, sources.catalog);
  const vdom$ = xs.combine(state$, actions.submit$.startWith(null)).map(([state]) => view(state));
  return {
    DOM: vdom$,
    catalog: catalog$,
  };
}

module.exports = app;
