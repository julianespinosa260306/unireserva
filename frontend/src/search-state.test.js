import { test } from 'node:test';
import assert from 'node:assert/strict';
import { changeFilter, finishSearch, initialSearch, typeClass } from './search-state.js';

const OUT_OF_SERVICE = 'El horario seleccionado está fuera del horario de servicio';
const SATURDAY = '2026-12-05';
const space = { id: 1, name: 'Cubículo C-101', type: 'Cubículo', capacity: 4, equipment: [] };

/** State after a search on Saturday, which the API rejects. */
const afterRejectedSearch = () => {
  const state = initialSearch(SATURDAY);
  return finishSearch(state, state.filters, { error: OUT_OF_SERVICE });
};

test('UR-42: changing a filter removes the alert of the previous search', () => {
  const before = afterRejectedSearch();
  const after = changeFilter(before, 'date', '2026-12-01');

  assert.equal(before.error, OUT_OF_SERVICE);
  assert.equal(after.error, '');
  assert.equal(after.filters.date, '2026-12-01');
});

test('changing a filter removes the results of the previous search', () => {
  const start = initialSearch('2026-12-03');
  const found = finishSearch(start, start.filters, { spaces: [space] });
  const after = changeFilter(found, 'type', 'Sala');

  assert.equal(found.result.spaces.length, 1);
  assert.equal(after.result, null);
});

test('ignores the answer of a search whose filters changed while it was running', () => {
  const start = initialSearch('2026-12-03');
  const changed = changeFilter(start, 'start', '11:00');

  assert.deepEqual(finishSearch(changed, start.filters, { spaces: [space] }), changed);
});

test('a failed search shows its error and no results', () => {
  const state = afterRejectedSearch();

  assert.equal(state.result, null);
  assert.equal(state.error, OUT_OF_SERVICE);
});

test('S2-05: each space type has its own badge class', () => {
  const classes = ['Cubículo', 'Sala', 'Laboratorio'].map(typeClass);

  assert.deepEqual(classes, ['type-cubicle', 'type-room', 'type-lab']);
  assert.equal(typeClass('Auditorio'), 'type-other');
});
