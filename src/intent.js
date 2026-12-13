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

function closest(event, selector) {
  const target = event && event.target;
  if (target && typeof target.closest === 'function') {
    const node = target.closest(selector);
    if (node) return node;
  }
  const current = event && event.currentTarget;
  if (current && typeof current.matches === 'function' && current.matches(selector)) return current;
  return null;
}

function readFilter(event) {
  const node = closest(event, '[data-filter-type]');
  const data = node && node.dataset;
  if (!data || !data.filterType || !data.filterUrl || !data.filterName) return null;
  return { type: data.filterType, url: data.filterUrl, name: data.filterName };
}

function readFilterId(event) {
  const node = closest(event, '[data-filter-id]');
  const data = node && node.dataset;
  return data && data.filterId ? data.filterId : '';
}

function intent(DOM) {
  const typed$ = DOM.select('#character-search').events('input').map(readQuery);
  const clear$ = DOM.select('[data-action="clear"]').events('click').mapTo('');
  const query$ = xs.merge(typed$, clear$);
  const selectName$ = DOM.select('.row').events('click').map(readName).filter(Boolean);
  const retry$ = DOM.select('[data-action="retry"]').events('click');
  const submit$ = DOM.select('form').events('submit', { preventDefault: true });
  const addFilter$ = DOM.select('[data-filter-type]').events('click').map(readFilter).filter(Boolean);
  const removeFilter$ = DOM.select('[data-action="remove-filter"]').events('click')
    .map(readFilterId)
    .filter(Boolean);
  return { query$, selectName$, retry$, submit$, addFilter$, removeFilter$ };
}

module.exports = intent;
