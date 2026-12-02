const { closeTestPool } = require('./helpers');

// Each test file has its own pool of the test database; close it so Jest can exit.
afterAll(closeTestPool);
