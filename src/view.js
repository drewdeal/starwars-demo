const { h } = require('@cycle/dom');

function view(state) {
  const phase = state && state.phase ? state.phase : 'idle';
  return h('div.page', { attrs: { 'data-phase': phase } }, [
    h('header.mast', [
      h('p.eyebrow', 'Star Wars'),
      h('h1', 'Datapad'),
    ]),
    h('main', { attrs: { 'aria-label': 'Character profile' } }, [
      h('p', 'Character datapad'),
    ]),
  ]);
}

module.exports = view;
