/** Helpers for the reservation screens (HU-03). */

const toMinutes = (time) => {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
};

/**
 * Duration of a time range as text, for example "2 horas" or "1 hora 30 minutos".
 * @param {string} start Start time "HH:MM".
 * @param {string} end End time "HH:MM".
 * @returns {string} Readable duration.
 */
export function durationLabel(start, end) {
  const total = toMinutes(end) - toMinutes(start);
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  const parts = [];
  if (hours > 0) parts.push(`${hours} ${hours === 1 ? 'hora' : 'horas'}`);
  if (minutes > 0) parts.push(`${minutes} minutos`);
  return parts.join(' ');
}

/**
 * Notice of the active reservations of the user (prototype screen 3).
 * @param {number} active Active reservations.
 * @param {number} max Maximum allowed.
 * @returns {string} Notice text.
 */
export function activeNotice(active, max) {
  return `Tienes ${active} de ${max} reservaciones activas`;
}

/**
 * Status shown in Mis reservaciones: a confirmed reservation that already ended is
 * "Concluida".
 * @param {{ status: string, active: boolean }} reservation Reservation from the API.
 * @returns {{ label: string, className: string }} Text and badge class.
 */
export function statusOf(reservation) {
  if (reservation.status === 'cancelada') return { label: 'Cancelada', className: 'badge-off' };
  if (!reservation.active) return { label: 'Concluida', className: 'badge-off' };
  return { label: 'Confirmada', className: 'badge-ok' };
}

/** Roles that can reserve a space (HU-03). */
export function canReserve(role) {
  return role === 'estudiante' || role === 'docente';
}
