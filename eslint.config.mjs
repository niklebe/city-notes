// @feature Platform Infrastructure (platform-infrastructure)
// Shared ESLint flat config for the Node packages (core, worker). apps/web has its own Next.js config.
import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import prettier from 'eslint-config-prettier';
import { globalIgnores } from 'eslint/config';

export default tseslint.config(
  globalIgnores(['**/dist/**', '**/node_modules/**', '**/drizzle/**']),
  js.configs.recommended,
  ...tseslint.configs.recommended,
  prettier,
  {
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },
);
// pr check
