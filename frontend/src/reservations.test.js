import { test } from 'node:test';
import assert from 'node:assert/strict';
import { activeNotice, canReserve, durationLabel, statusOf } from './reservations.js';

test('HU-03: shows the duration of the range in words', () => {
  assert.equal(durationLabel('10:00', '12:00'), '2 horas');
  assert.equal(durationLabel('10:00', '11:00'), '1 hora');
  assert.equal(durationLabel('10:00', '11:30'), '1 hora 30 minutos');
  assert.equal(durationLabel('10:00', '10:30'), '30 minutos');
});

test('HU-03: notice of active reservations, as in prototype screen 3', () => {
  assert.equal(activeNotice(1, 2), 'Tienes 1 de 2 reservaciones activas');
});

test('HU-03: status of each reservation in Mis reservaciones', () => {
  assert.deepEqual(statusOf({ status: 'confirmada', active: true }), {
    label: 'Confirmada',
    className: 'badge-ok',
  });
  assert.equal(statusOf({ status: 'confirmada', active: false }).label, 'Concluida');
  assert.equal(statusOf({ status: 'cancelada', active: false }).label, 'Cancelada');
});

test('HU-03: only students and teachers can reserve', () => {
  assert.deepEqual(['estudiante', 'docente', 'encargado', 'administrador'].map(canReserve), [
    true,
    true,
    false,
    false,
  ]);
});
