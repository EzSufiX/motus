module.exports = {
  root: true,
  ...require('@motus/config/eslint.js'),
  ignorePatterns: ['dist', 'node_modules', '.expo', 'expo-env.d.ts'],
};
