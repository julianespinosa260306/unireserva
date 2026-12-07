-- HU-03 (Sprint 3): una reservación nueva queda "Confirmada" (CA-03.1).
-- Cambia el estado "activa" de la migración 001 por "confirmada" y fija los dos estados válidos.
UPDATE reservations SET status = 'confirmada' WHERE status = 'activa';

ALTER TABLE reservations ALTER COLUMN status SET DEFAULT 'confirmada';

ALTER TABLE reservations
  ADD CONSTRAINT reservations_status_check CHECK (status IN ('confirmada', 'cancelada'));

-- Mis reservaciones y el límite de 2 activas (CA-03.3) buscan por usuario.
CREATE INDEX reservations_user_index ON reservations (user_id, date);
