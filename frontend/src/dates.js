/** Today's local date as "YYYY-MM-DD". */
export function todayString(date = new Date()) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

/** Next service day (Monday to Friday) after today. */
export function nextServiceDay(date = new Date()) {
  const next = new Date(date);
  do {
    next.setDate(next.getDate() + 1);
  } while (next.getDay() === 0 || next.getDay() === 6);
  return todayString(next);
}

/** "2026-12-03" → "jueves 3 de diciembre". */
export function longDate(value) {
  const date = new Date(`${value}T12:00:00`);
  const weekday = date.toLocaleDateString('es-MX', { weekday: 'long' });
  const dayAndMonth = date.toLocaleDateString('es-MX', { day: 'numeric', month: 'long' });
  return `${weekday} ${dayAndMonth}`;
}

/** Times every 30 minutes between two hours, as "HH:MM". */
export function timeOptions(from, to) {
  const options = [];
  for (let minutes = from * 60; minutes <= to * 60; minutes += 30) {
    const hours = String(Math.floor(minutes / 60)).padStart(2, '0');
    options.push(`${hours}:${minutes % 60 === 0 ? '00' : '30'}`);
  }
  return options;
}
