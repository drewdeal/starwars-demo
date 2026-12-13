const xs = require('xstream').default;

function readQuery(event) {
  return event && event.target ? event.target.value : '';
}

function readName(event) {
  const target = event && event.target;
  if (target && typeof target.closest === 'function') {
    const row = target.closest('[data-name]');
    if (row && row.dataset && row.dataset.name) return row.dataset.name;
  }
  const current = event && event.currentTarget;
  if (current && current.dataset && current.dataset.name) return current.dataset.name;
  return '';
}

function intent(DOM) {
  const typed$ = DOM.select('#character-search').events('input').map(readQuery);
  const clear$ = DOM.select('[data-action="clear"]').events('click').mapTo('');
  const query$ = xs.merge(typed$, clear$);
  const selectName$ = DOM.select('.row').events('click').map(readName).filter(Boolean);
  const retry$ = DOM.select('[data-action="retry"]').events('click');
  const submit$ = DOM.select('form').events('submit', { preventDefault: true });
  return { query$, selectName$, retry$, submit$ };
}

module.exports = intent;
