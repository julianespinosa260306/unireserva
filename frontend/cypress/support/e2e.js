// Password of the demo accounts in backend/src/data/seed.js. Test data only.
const DEMO_PASSWORD = 'UniReserva2026!';

/** Opens the app and signs in from the login screen. */
Cypress.Commands.add('login', (email, password = DEMO_PASSWORD) => {
  cy.visit('/');
  cy.get('#email').type(email);
  cy.get('#password').type(password, { log: false });
  cy.get('button[type=submit]').click();
});
