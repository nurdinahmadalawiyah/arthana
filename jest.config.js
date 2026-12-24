module.exports = {
  preset: "jest-expo",
  testMatch: ["<rootDir>/tests/ui/**/*.test.tsx"],
  setupFilesAfterEnv: ["<rootDir>/tests/ui/setup.tsx"],
  moduleNameMapper: { "\\.css$": "<rootDir>/tests/ui/style-stub.js" },
  restoreMocks: true,
  clearMocks: true,
  passWithNoTests: false,
};
