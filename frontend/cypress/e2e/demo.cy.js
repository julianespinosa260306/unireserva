import { nextServiceDay, todayString } from '../../src/dates.js';

// The 4 steps of the increment demo (Sprint Review), run against the real API.
const MANAGER = 'luis.ramos@itson.edu.mx';
const STUDENT = 'ana.lopez@potros.itson.edu.mx';
const BUSY_SPACES = ['Cubículo C-104', 'Cubículo C-110', 'Sala de estudio S-2'];

const dayFromToday = (step, accept) => {
  const date = new Date();
  do {
    date.setDate(date.getDate() + step);
  } while (!accept(date));
  return todayString(date);
};
const nextSaturday = () => dayFromToday(1, (date) => date.getDay() === 6);
const yesterday = () => dayFromToday(-1, () => true);

describe('Demo of increment 1', () => {
  it('Step 1 (HU-01): rejects a non-institutional email and lets the manager in', () => {
    cy.login('ana.lopez@gmail.com');
    cy.contains('.alert', 'Use su correo institucional');
    cy.screenshot('paso-1a-correo-no-institucional');

    cy.get('#email').clear().type(MANAGER);
    cy.get('button[type=submit]').click();
    cy.contains('h1', 'Catálogo de espacios');
    cy.screenshot('paso-1b-catalogo');
  });

  it('Step 2 (HU-06): registers a space and rejects the same name again', () => {
    const name = `Cubículo E2E-${Date.now() % 100000}`;
    const register = () => {
      cy.contains('button', 'Nuevo espacio').click();
      cy.get('#name').type(name);
      cy.get('#space-type').select('Cubículo');
      cy.get('#capacity').type('4');
      cy.contains('button[type=submit]', 'Guardar').click();
    };
    cy.login(MANAGER);

    register();
    cy.contains('.alert', 'Espacio registrado en el catálogo');
    cy.contains('td', name);

    register();
    cy.contains('.alert', 'Ya existe un espacio con ese nombre');
    cy.screenshot('paso-2-nombre-repetido');
  });

  it('Step 3 (HU-02): shows only the free spaces, each with its type', () => {
    cy.login(STUDENT);
    cy.get('#date').should('have.value', nextServiceDay());
    cy.get('#start').select('10:00');
    cy.get('#end').select('12:00');
    cy.get('.filters-button').click();

    cy.contains('.space-card h3', 'Cubículo C-101');
    BUSY_SPACES.forEach((busy) => cy.contains('.space-card h3', busy).should('not.exist'));
    cy.get('.space-card .badge-type').first().should('have.text', 'Cubículo');
    cy.screenshot('paso-3-busqueda', { capture: 'fullPage' });
  });

  it('Step 4 (HU-02, UR-42): warns about a Saturday and blocks a past date', () => {
    cy.login(STUDENT);
    cy.get('#date').clear().type(nextSaturday());
    cy.get('.filters-button').click();
    cy.contains('.alert', 'El horario seleccionado está fuera del horario de servicio');
    cy.screenshot('paso-4a-sabado');

    cy.get('#date').clear().type(yesterday());
    cy.contains('.field-message', 'Seleccione una fecha vigente');
    cy.get('.alert').should('not.exist');
    cy.get('.filters-button').should('be.disabled');
    cy.screenshot('paso-4b-fecha-pasada');
  });
});
