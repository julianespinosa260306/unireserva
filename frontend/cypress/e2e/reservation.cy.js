import { nextServiceDay } from '../../src/dates.js';

// Sprint 3: HU-03 Reservar un espacio, run against the real API after demo.cy.js.
const STUDENT = 'ana.lopez@potros.itson.edu.mx';

const searchFrom = (start, end) => {
  cy.get('#start').select(start);
  cy.get('#end').select(end);
  cy.get('.filters-button').click();
};

const reserve = (spaceName) => {
  cy.contains('.space-card', spaceName).contains('button', 'Reservar').click();
  cy.contains('.modal button', 'Confirmar reservación').click();
};

describe('Sprint 3: reserve a space (HU-03)', () => {
  it('CA-03.4 and CA-03.1: rejects 3 hours, then confirms 2 and shows it in Mis reservaciones', () => {
    cy.login(STUDENT);
    cy.get('#date').should('have.value', nextServiceDay());

    searchFrom('10:00', '13:00');
    reserve('Cubículo C-102');
    cy.contains('.modal', 'Tienes 1 de 2 reservaciones activas');
    cy.contains('.modal .alert', 'La duración máxima es de 2 horas');
    cy.screenshot('hu03-1-duracion-maxima');
    cy.contains('.modal button', 'Cancelar').click();

    searchFrom('10:00', '12:00');
    reserve('Cubículo C-102');
    cy.contains('.alert', 'Reservación confirmada. Folio R-');
    cy.contains('.space-card h3', 'Cubículo C-102').should('not.exist');
    cy.screenshot('hu03-2-reservacion-confirmada');

    cy.contains('nav button', 'Mis reservaciones').click();
    cy.contains('tr', 'Cubículo C-102').contains('Confirmada');
    cy.contains('Tienes 2 de 2 reservaciones activas');
    cy.screenshot('hu03-3-mis-reservaciones');
  });

  it('CA-03.3: rejects a third active reservation', () => {
    cy.login(STUDENT);
    searchFrom('14:00', '15:00');
    reserve('Cubículo C-108');
    cy.contains('.modal .alert', 'Límite de 2 reservaciones activas alcanzado');
    cy.screenshot('hu03-4-limite-de-reservaciones');
  });
});
