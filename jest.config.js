module.exports = {
  preset: "jest-expo",
  testMatch: ["<rootDir>/tests/**/presentation/**/*.test.tsx"],
  setupFilesAfterEnv: ["<rootDir>/tests/jest-setup.tsx"],
  moduleNameMapper: { "\\.css$": "<rootDir>/tests/style-stub.js" },
  restoreMocks: true,
  clearMocks: true,
  passWithNoTests: false,
};
