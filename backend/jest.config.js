module.exports = {
  testEnvironment: 'node',
  setupFilesAfterEnv: ['<rootDir>/tests/setup.js'],
  collectCoverageFrom: ['src/**/*.js', '!src/server.js'],
  coverageThreshold: {
    './src/services/': {
      statements: 70,
      branches: 70,
      functions: 70,
      lines: 70,
    },
  },
  // With TEST_DATABASE_URL every test file uses the same PostgreSQL database, so the files
  // run one at a time; with the memory store they run in parallel.
  maxWorkers: process.env.TEST_DATABASE_URL ? 1 : '50%',
};
