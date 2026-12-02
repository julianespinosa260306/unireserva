import { defineConfig } from 'cypress';

// End-to-end tests of the demo (S2-07). The API serves the built frontend on port 3000.
export default defineConfig({
  e2e: {
    baseUrl: 'http://localhost:3000',
    specPattern: 'cypress/e2e/**/*.cy.js',
    supportFile: 'cypress/support/e2e.js',
    viewportWidth: 1280,
    viewportHeight: 860,
    video: false,
  },
});
