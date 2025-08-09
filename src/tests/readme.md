# Tests

This directory contains all test files for the finance application.

## Test Structure

- `unit/`: Unit tests for individual components
- `integration/`: Integration tests for API endpoints and service interactions
- `fixtures/`: Test data and mock objects

## Running Tests

```bash
# Run all tests
npm test

# Run unit tests only
npm run test:unit

# Run integration tests only
npm run test:integration

# Run tests with coverage
npm run test:coverage
```

## Test Naming Convention

- Unit tests: `*.test.ts`
- Integration tests: `*.spec.ts`

## Adding New Tests

When adding new features, please ensure appropriate test coverage by adding corresponding test files.