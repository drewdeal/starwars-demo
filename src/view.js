const { h } = require('@cycle/dom');

function children(nodes) {
  return nodes.filter(Boolean);
}

function view(state) {
  const phase = state && state.phase ? state.phase : 'idle';
  const current = state || {};
  return h('div.page', { attrs: { 'data-phase': phase } }, [
    h('a.skip', { attrs: { href: '#character-search' } }, 'Skip to search'),
    h('div.device', [
      mast(current),
      h('div.layout', [
        h('aside', { attrs: { 'aria-label': 'Character lookup' } }, children([
          searchForm(current),
          phase === 'ready' ? statusRegion(current) : null,
          phase === 'ready' ? characterList(current) : null,
        ])),
        h('main', { attrs: { id: 'profile', 'aria-label': 'Character profile' } }, [
          phase === 'ready' ? profileView(current.profile, current.filters) : pendingPanel(phase),
        ]),
      ]),
    ]),
  ]);
}

const FILTER_TIP = 'toggle filter';

function filterDomId(prefix, type, url) {
  const slug = String(url || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return `${prefix}-${type}-${slug}`;
}

function filterPressed(filters, type, url) {
  const id = `${type}:${String(url || '').replace(/\/$/, '')}`;
  return (filters || []).some((item) => item.id === id);
}

function mast(state) {
  const filters = (state && state.filters) || [];
  return h('header.mast', [
    h('div.mast-brand', [
      h('p.eyebrow', 'Star Wars'),
      h('div.mast-heading', children([
        h('h1', 'Datapad'),
        filters.length
          ? h('ul.chips', { attrs: { 'aria-label': 'Active filters' } }, filters.map(chipView))
          : null,
      ])),
    ]),
    h('p.tagline', 'Who they are, in one glance'),
  ]);
}

function chipView(filter) {
  return h('li.chip', [
    h('span.chip-label', filter.label),
    h('button.chip-remove', {
      attrs: {
        type: 'button',
        'data-action': 'remove-filter',
        'data-filter-id': filter.id,
        'aria-label': filter.removeLabel,
      },
    }, 'X'),
  ]);
}

function filterHit(type, name, url, body, pressed) {
  const tipId = filterDomId('filter-tip', type, url);
  const nameId = filterDomId('filter-name', type, url);
  return h('button.filter-hit', {
    style: { 'anchor-name': `--${tipId}` },
    attrs: {
      type: 'button',
      'aria-pressed': pressed ? 'true' : 'false',
      'aria-labelledby': nameId,
      'aria-describedby': tipId,
      'data-filter-type': type,
      'data-filter-url': url,
      'data-filter-name': name,
    },
  }, [
    h('span.filter-name', { attrs: { id: nameId } }, body),
    h('span.filter-tip', {
      style: { 'position-anchor': `--${tipId}` },
      attrs: { id: tipId, role: 'tooltip' },
    }, FILTER_TIP),
  ]);
}

function searchForm(state) {
  const query = state.query || '';
  return h('form', { attrs: { id: 'search-form', role: 'search' } }, [
    h('label', { attrs: { for: 'character-search' } }, 'Search characters'),
    h('div.search-row', children([
      h('input#character-search', {
        props: { type: 'search', value: query },
        attrs: {
          placeholder: 'A few letters of a name',
          autocomplete: 'off',
          enterkeyhint: 'search',
          spellcheck: 'false',
        },
      }),
      query
        ? h('button.clear', { attrs: { type: 'button', 'data-action': 'clear' } }, 'Clear search')
        : null,
    ])),
  ]);
}

function statusRegion(state) {
  return h('div.status', {
    class: { 'is-empty': !!state.noMatch },
    attrs: {
      id: 'result-status',
      'aria-live': 'polite',
      'aria-atomic': 'true',
    },
  }, state.statusText || '');
}

function characterList(state) {
  const people = state.people || [];
  return h('div.list-scroll', {
    attrs: {
      role: 'region',
      'aria-label': 'Characters',
      tabindex: '0',
      'data-list-scroll': 'true',
    },
  }, [
    h('ul.rows', {
      attrs: {
        id: 'character-list',
        'data-list': 'characters',
        'data-ready': 'true',
      },
    }, people.map(characterRow)),
  ]);
}

function revealRow(elm) {
  if (!elm || typeof elm.getBoundingClientRect !== 'function' || typeof elm.closest !== 'function') return;
  const container = elm.closest('[data-list-scroll]');
  if (!container || typeof container.getBoundingClientRect !== 'function') return;
  const place = () => {
    const row = elm.getBoundingClientRect();
    const box = container.getBoundingClientRect();
    if (row.height === 0 && box.height === 0) return;
    if (row.top < box.top) container.scrollTop -= box.top - row.top;
    else if (row.bottom > box.bottom) container.scrollTop += row.bottom - box.bottom;
  };
  if (typeof requestAnimationFrame === 'function') requestAnimationFrame(place);
  else place();
}

function characterRow(person) {
  const data = {
    class: { 'is-selected': !!person.selected },
    attrs: {
      type: 'button',
      'data-name': person.name,
      'aria-label': person.name,
      'aria-current': person.selected ? 'true' : 'false',
    },
  };
  if (person.selected) {
    data.hook = {
      insert(vnode) {
        revealRow(vnode && vnode.elm);
      },
      postpatch(oldVnode, vnode) {
        const attrs = oldVnode && oldVnode.data && oldVnode.data.attrs;
        const wasSelected = !!(attrs && attrs['aria-current'] === 'true');
        if (!wasSelected) revealRow(vnode && vnode.elm);
      },
    };
  }
  return h('li', { key: person.name }, [
    h('button.row', data, [
      h('span.mono', { attrs: { 'aria-hidden': 'true' } }, person.monogram || ''),
      h('span.row-text', [
        h('span.name', person.name),
        h('span.sub', person.homeworld || ''),
      ]),
    ]),
  ]);
}

function pendingPanel(phase) {
  if (phase === 'loading') {
    return h('div.panel', {
      attrs: { 'data-state': 'loading', role: 'status', 'aria-live': 'polite' },
    }, [
      h('h2', 'Loading character data'),
      h('p', 'Character data is loading.'),
    ]);
  }
  if (phase === 'error') {
    return h('div.panel.panel-error', {
      attrs: { 'data-state': 'error', role: 'alert' },
    }, [
      h('h2', 'Character data could not be loaded'),
      h('p', 'The catalog did not come through. Try again in a moment.'),
      h('button.retry', { attrs: { type: 'button', 'data-action': 'retry' } }, 'Retry'),
    ]);
  }
  return h('div.panel', { attrs: { 'data-state': 'idle' } }, [
    h('h2', 'Character catalog'),
    h('p', 'The character list is not on screen yet.'),
  ]);
}

function profileView(profile, filters) {
  if (!profile) {
    return h('div.empty-profile', [
      h('h2', 'No character selected'),
      h('p', 'Choose a name from the list to scan attributes, species, homeworld, films, and craft.'),
    ]);
  }
  return h('article.profile', { attrs: { 'data-profile': profile.name } }, [
    h('div.who', [
      h('div.avatar', { attrs: { 'aria-hidden': 'true' } }, profile.monogram || ''),
      h('h2', { attrs: { 'data-field': 'name' } }, profile.name),
    ]),
    h('div.identity', [
      h('div.cell', [
        h('span.k', 'Species'),
        h('span.badge', {
          class: { 'is-known': !(profile.species && profile.species.intentionalGap) },
          attrs: speciesAttrs(profile.species),
        }, profile.species ? profile.species.text : ''),
      ]),
      h('div.cell', [
        h('span.k', 'Homeworld'),
        h('span.home-value', {
          class: { 'is-missing': !!(profile.homeworld && profile.homeworld.missing) },
        }, homeworldBody(profile.homeworld, filters)),
      ]),
    ]),
    h('section', { attrs: { 'aria-labelledby': 'attr-heading' } }, [
      h('h3', { attrs: { id: 'attr-heading' } }, 'Attributes'),
      h('div.attrs', (profile.fields || []).map(fieldView)),
    ]),
    h('section', { attrs: { 'aria-labelledby': 'films-heading' } }, [
      h('h3', { attrs: { id: 'films-heading' } }, 'Films'),
      h('p.hint', 'Episode order, I through VI. Amber edge: appears. Plain edge: absent.'),
      h('ol.films', (profile.films || []).map((film) => filmView(film, filters))),
    ]),
    h('div.craft-grid', [
      craftSection('starships', 'Starships', profile.starships, profile.starshipLinks, filters),
      craftSection('vehicles', 'Vehicles', profile.vehicles, profile.vehicleLinks, filters),
    ]),
  ]);
}

function speciesAttrs(species) {
  const attrs = { 'data-field': 'species' };
  if (species && species.intentionalGap) attrs['data-gap'] = 'intentional';
  if (species && species.missing) attrs['data-missing'] = 'true';
  return attrs;
}

function valueAttrs(field, value) {
  const attrs = { 'data-field': field };
  if (value && value.missing) attrs['data-missing'] = 'true';
  return attrs;
}

function fieldView(field) {
  const missing = !!field.missing;
  const body = missing || !field.unit
    ? [h('span.v', { class: { 'is-missing': missing } }, field.text)]
    : [h('span.v', field.text), ' ', h('span.u', field.unit)];
  return h('div.attr', [
    h('span.k', field.label),
    h('span', { attrs: valueAttrs(field.key, field) }, body),
  ]);
}

function homeworldBody(home, filters) {
  if (!home || !home.text) return '';
  const name = h('span', { attrs: valueAttrs('homeworld', home) }, home.text);
  if (!home.url) return name;
  return filterHit('planet', home.text, home.url, name, filterPressed(filters, 'planet', home.url));
}

function filmView(film, filters) {
  const active = film.presence === 'active';
  const body = [
    h('span.num', film.episode),
    h('span.title', film.title),
    h('span.flag', active ? 'Appears' : 'Absent'),
  ];
  return h('li', {
    class: { film: true, 'is-in': active, 'is-out': !active, 'is-filter': !!film.url },
    attrs: {
      'data-episode': film.episode,
      'data-title': film.title,
      'data-presence': film.presence,
    },
  }, film.url ? [filterHit('film', film.title, film.url, body, filterPressed(filters, 'film', film.url))] : body);
}

function craftSection(key, label, names, links, filters) {
  const type = key === 'vehicles' ? 'vehicle' : 'starship';
  const list = links && links.length
    ? links
    : (names || []).map((name) => ({ name, url: '' }));
  const id = key + '-heading';
  return h('section.craft', {
    attrs: { 'data-craft': key, 'aria-labelledby': id },
  }, [
    h('h3', { attrs: { id: id } }, label),
    list.length === 0
      ? h('p.badge.none', { attrs: { 'data-craft-empty': 'true' } }, 'None')
      : h('ul.craft-list', list.map((item) => h('li.craft-card', {
        attrs: { 'data-craft-name': item.name },
      }, [
        item.url
          ? filterHit(type, item.name, item.url, item.name, filterPressed(filters, type, item.url))
          : h('span.craft-name', item.name),
      ]))),
  ]);
}

module.exports = view;
