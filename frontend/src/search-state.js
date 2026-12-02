/** CSS class of the badge of each space type (S2-05), so the type stands out on each card. */
const TYPE_CLASSES = {
  Cubículo: 'type-cubicle',
  Sala: 'type-room',
  Laboratorio: 'type-lab',
};

/**
 * CSS class for the badge and the card of a space type.
 * @param {string} type Space type.
 * @returns {string} Class name.
 */
export function typeClass(type) {
  return TYPE_CLASSES[type] || 'type-other';
}

/**
 * Initial state of the search screen.
 * @param {string} date First date to show, as "YYYY-MM-DD".
 * @returns {{ filters: object, result: object|null, error: string }} State.
 */
export function initialSearch(date) {
  return {
    filters: { date, start: '10:00', end: '12:00', type: '', capacity: '4' },
    result: null,
    error: '',
  };
}

/**
 * Changes one filter. The alert and the results belong to the previous filters, so they
 * are cleared at once (UR-42).
 * @param {object} state Current state.
 * @param {string} name Filter name.
 * @param {string} value New value.
 * @returns {object} New state.
 */
export function changeFilter(state, name, value) {
  return { filters: { ...state.filters, [name]: value }, result: null, error: '' };
}

const sameFilters = (a, b) => Object.keys(a).every((key) => a[key] === b[key]);

/**
 * Applies the answer of a search. If a filter changed while the search was running, the
 * answer belongs to the old filters and is ignored.
 * @param {object} state Current state.
 * @param {object} requested Filters used by the search.
 * @param {{ spaces?: object[], error?: string }} outcome Spaces found or error message.
 * @returns {object} New state.
 */
export function finishSearch(state, requested, outcome) {
  if (!sameFilters(state.filters, requested)) {
    return state;
  }
  if (outcome.error) {
    return { ...state, result: null, error: outcome.error };
  }
  return { ...state, result: { spaces: outcome.spaces, filters: requested }, error: '' };
}
