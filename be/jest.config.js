export const testEnvironment = 'node';
export const coverageDirectory = 'coverage';
export const collectCoverageFrom = [
    'src/**/*.js',
    '!src/app.js',
    '!src/config/*.js',
    '!src/tests/**',
];
export const testMatch = [
    '**/tests/**/*.test.js',
];
export const coverageThreshold = {
    global: {
        branches: 70,
        funtions: 70,
        lines: 70,
        statements: 70
    }
};
export const testTimeout = 10000;