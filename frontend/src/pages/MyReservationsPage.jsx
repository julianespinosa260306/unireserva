import { useEffect, useState } from 'react';
import Alert from '../components/Alert.jsx';
import { api } from '../api.js';
import { longDate } from '../dates.js';
import { activeNotice, statusOf } from '../reservations.js';

/** Mis reservaciones (HU-03), based on screen 4 of the approved prototype, without cancel. */
export default function MyReservationsPage({ token, onSessionExpired }) {
  const [mine, setMine] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/reservations/mine', { token })
      .then(setMine)
      .catch((requestError) => {
        if (requestError.status === 401) onSessionExpired();
        setError(requestError.message);
      });
  }, []);

  return (
    <>
      <div className="page-title">
        <h1>Mis reservaciones</h1>
        <p className="muted">Tus reservaciones con su folio y estado.</p>
      </div>
      <Alert>{error}</Alert>
      {mine && (
        <section className="card reservations-card">
          <div className="card-head">
            <h2>Reservaciones ({mine.reservations.length})</h2>
            <span className="muted">{activeNotice(mine.active, mine.maxActive)}</span>
          </div>
          {mine.reservations.length === 0 ? (
            <p className="muted empty">Aún no tienes reservaciones. Búscalas en Buscar espacios.</p>
          ) : (
            <table className="reservations">
              <thead>
                <tr>
                  <th>Folio</th>
                  <th>Espacio</th>
                  <th>Fecha</th>
                  <th>Horario</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {mine.reservations.map((item) => {
                  const status = statusOf(item);
                  return (
                    <tr key={item.id}>
                      <td>{item.folio}</td>
                      <td>{item.spaceName}</td>
                      <td>{longDate(item.date)}</td>
                      <td>
                        {item.start} – {item.end}
                      </td>
                      <td>
                        <span className={`badge ${status.className}`}>{status.label}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
          <p className="footnote">Cancelar una reservación (HU-04) quedó fuera de este release.</p>
        </section>
      )}
    </>
  );
}
