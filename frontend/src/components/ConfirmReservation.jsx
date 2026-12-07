import { useState } from 'react';
import Alert from './Alert.jsx';
import { api } from '../api.js';
import { longDate } from '../dates.js';
import { activeNotice, durationLabel } from '../reservations.js';
import { typeClass } from '../search-state.js';

/** Confirm reservation dialog (HU-03), based on screen 3 of the approved prototype. */
export default function ConfirmReservation({ space, filters, mine, token, onClose, onConfirmed }) {
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const confirm = async () => {
    setSaving(true);
    setError('');
    try {
      const body = {
        spaceId: space.id,
        date: filters.date,
        start: filters.start,
        end: filters.end,
      };
      const reservation = await api('/reservations', { method: 'POST', token, body });
      onConfirmed(reservation);
    } catch (requestError) {
      setError(requestError.message);
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop">
      <section
        className="card modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
      >
        <h2 id="confirm-title">Confirmar reservación</h2>
        <Alert>{error}</Alert>
        <dl className="summary">
          <dt>Espacio</dt>
          <dd>
            {space.name}{' '}
            <span className={`badge badge-type ${typeClass(space.type)}`}>{space.type}</span>
          </dd>
          <dt>Fecha</dt>
          <dd>{longDate(filters.date)}</dd>
          <dt>Horario</dt>
          <dd>
            {filters.start} a {filters.end}
          </dd>
          <dt>Duración</dt>
          <dd>{durationLabel(filters.start, filters.end)}</dd>
        </dl>
        {mine && <Alert type="info">{activeNotice(mine.active, mine.maxActive)}</Alert>}
        <label className="checkbox muted">
          <input type="checkbox" disabled /> Repetir cada semana (solo docentes; fuera de este
          release)
        </label>
        <div className="form-actions">
          <button type="button" className="button button-secondary" onClick={onClose}>
            Cancelar
          </button>
          <button
            type="button"
            className="button confirm-button"
            onClick={confirm}
            disabled={saving}
          >
            {saving ? 'Confirmando…' : 'Confirmar reservación'}
          </button>
        </div>
      </section>
    </div>
  );
}
