import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

// Enforces the dependency rule: inner layers can't import outer ones.
function forbidImports(...groups) {
  return {
    'no-restricted-imports': [
      'error',
      {
        patterns: groups.map(({ group, message }) => ({ group, message })),
      },
    ],
  };
}

const outerLayers = {
  presentation: { group: ['**/presentation/**'], message: 'Inner layers must not depend on the UI.' },
  infrastructure: {
    group: ['**/infrastructure/**'],
    message: 'Depend on a port (application/ports) instead of an infrastructure adapter.',
  },
  application: { group: ['**/application/**'], message: 'The domain must not depend on the application layer.' },
  main: { group: ['**/main/**'], message: 'Only main.tsx may use the composition root.' },
  react: { group: ['react', 'react-dom', 'react-dom/*'], message: 'Domain and application code must not use React.' },
};

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser,
    },
  },

  {
    files: ['src/domain/**'],
    rules: forbidImports(
      outerLayers.application,
      outerLayers.infrastructure,
      outerLayers.presentation,
      outerLayers.main,
      outerLayers.react,
    ),
  },
  {
    files: ['src/application/**'],
    rules: forbidImports(outerLayers.infrastructure, outerLayers.presentation, outerLayers.main, outerLayers.react),
  },
  {
    files: ['src/infrastructure/**'],
    rules: forbidImports(outerLayers.presentation, outerLayers.main, outerLayers.react),
  },
  {
    files: ['src/presentation/**'],
    rules: forbidImports(outerLayers.infrastructure, outerLayers.main),
  },
]);
