// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*'],
  },
  {
    // App code must use AppText so the default font (Inter) is applied.
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/components/AppText.tsx'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'react-native',
              importNames: ['Text'],
              message: 'Use AppText from @/components/AppText instead.',
            },
          ],
        },
      ],
    },
  },
]);
