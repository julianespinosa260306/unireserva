import { useEffect, useState } from 'react';
import Alert from '../components/Alert.jsx';
import Field from '../components/Field.jsx';
import ConfirmReservation from '../components/ConfirmReservation.jsx';
import { api } from '../api.js';
import { longDate, nextServiceDay, timeOptions, todayString } from '../dates.js';
import { changeFilter, finishSearch, initialSearch, typeClass } from '../search-state.js';
import { canReserve } from '../reservations.js';

const TYPES = ['Cubículo', 'Sala', 'Laboratorio'];
const CAPACITIES = [1, 2, 4, 6, 8, 10, 20, 30];
const STARTS = timeOptions(7, 20.5);
const ENDS = timeOptions(7.5, 21);

/**
 * Search screen (HU-02), based on screen 2 of the approved prototype. Students and
 * teachers reserve from each card (HU-03).
 */
export default function SearchPage({ token, user, onSessionExpired }) {
  const [search, setSearch] = useState(() => initialSearch(nextServiceDay()));
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState(null);
  const [notice, setNotice] = useState('');
  const [mine, setMine] = useState(null);
  const { filters, result, error } = search;
  const reserver = canReserve(user?.role);

  const loadMine = () => {
    if (reserver)
      api('/reservations/mine', { token })
        .then(setMine)
        .catch(() => setMine(null));
  };

  useEffect(loadMine, []);

  const pastDate = filters.date < todayString();
  // Changing any filter clears the alert and the results of the previous search (UR-42).
  const update = (name) => (event) => {
    const { value } = event.target;
    setNotice('');
    setSearch((state) => changeFilter(state, name, value));
  };

  const runSearch = async (requested) => {
    setSearch((state) => ({ ...state, error: '' }));
    setLoading(true);
    try {
      const query = new URLSearchParams(Object.entries(requested).filter(([, value]) => value));
      const spaces = await api(`/spaces/available?${query}`, { token });
      setSearch((state) => finishSearch(state, requested, { spaces }));
    } catch (requestError) {
      if (requestError.status === 401) onSessionExpired();
      setSearch((state) => finishSearch(state, requested, { error: requestError.message }));
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (event) => {
    event.preventDefault();
    setNotice('');
    runSearch(filters);
  };

  // After a reservation the space leaves the results and the active count changes.
  const handleConfirmed = (reservation) => {
    setSelected(null);
    setNotice(
      `Reservación confirmada. Folio ${reservation.folio}. La encuentras en Mis reservaciones.`,
    );
    loadMine();
    runSearch(result ? result.filters : filters);
  };

  return (
    <>
      <div className="page-title">
        <h1>Buscar espacios</h1>
        <p className="muted">Elige fecha y horario para ver solo los espacios libres.</p>
      </div>
      <form className="card filters" onSubmit={handleSearch}>
        <Field label="Fecha" htmlFor="date" error={pastDate ? 'Seleccione una fecha vigente' : ''}>
          <input
            id="date"
            type="date"
            min={todayString()}
            value={filters.date}
            onChange={update('date')}
          />
        </Field>
        <Field label="Hora de inicio" htmlFor="start">
          <select id="start" value={filters.start} onChange={update('start')}>
            {STARTS.map((time) => (
              <option key={time}>{time}</option>
            ))}
          </select>
        </Field>
        <Field label="Hora de fin" htmlFor="end">
          <select id="end" value={filters.end} onChange={update('end')}>
            {ENDS.map((time) => (
              <option key={time}>{time}</option>
            ))}
          </select>
        </Field>
        <Field label="Tipo de espacio" htmlFor="type">
          <select id="type" value={filters.type} onChange={update('type')}>
            <option value="">Todos</option>
            {TYPES.map((type) => (
              <option key={type}>{type}</option>
            ))}
          </select>
        </Field>
        <Field label="Capacidad mínima" htmlFor="capacity">
          <select id="capacity" value={filters.capacity} onChange={update('capacity')}>
            {CAPACITIES.map((capacity) => (
              <option key={capacity} value={capacity}>
                {capacity} {capacity === 1 ? 'persona' : 'personas'}
              </option>
            ))}
          </select>
        </Field>
        <button type="submit" className="button filters-button" disabled={pastDate || loading}>
          {loading ? 'Buscando…' : 'Buscar'}
        </button>
      </form>
      <Alert>{error}</Alert>
      <Alert type="success">{notice}</Alert>
      {result && <Results {...result} reserver={reserver} onReserve={setSelected} />}
      {selected && (
        <ConfirmReservation
          space={selected}
          filters={result.filters}
          mine={mine}
          token={token}
          onClose={() => setSelected(null)}
          onConfirmed={handleConfirmed}
        />
      )}
    </>
  );
}

function Results({ spaces, filters, reserver, onReserve }) {
  if (spaces.length === 0) {
    return <Alert type="info">No hay espacios disponibles en este horario</Alert>;
  }
  return (
    <section aria-live="polite">
      <p className="results-title">
        <strong>
          {spaces.length} {spaces.length === 1 ? 'espacio disponible' : 'espacios disponibles'}
        </strong>
        <span className="muted">
          {' '}
          · {longDate(filters.date)}, {filters.start} a {filters.end}
        </span>
      </p>
      <div className="cards">
        {spaces.map((space) => (
          <article key={space.id} className={`card space-card ${typeClass(space.type)}`}>
            <div className="space-card-head">
              <h3>{space.name}</h3>
              <span className="badge badge-ok">Disponible</span>
            </div>
            <p>
              <span className={`badge badge-type ${typeClass(space.type)}`}>{space.type}</span>
            </p>
            <p className="muted">Capacidad: {space.capacity} personas</p>
            <p className="muted">Equipamiento: {space.equipment.join(', ') || 'sin registro'}</p>
            <div className="space-card-foot">
              <span>
                {filters.start} – {filters.end}
              </span>
              <button
                type="button"
                className="button"
                disabled={!reserver}
                title={reserver ? '' : 'Solo estudiantes y docentes pueden reservar'}
                onClick={() => onReserve(space)}
              >
                Reservar
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
