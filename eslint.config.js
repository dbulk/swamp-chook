import js from '@eslint/js';
import stylistic from '@stylistic/eslint-plugin';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';

export default defineConfig(
  globalIgnores(['dist/']),
  js.configs.recommended,
  tseslint.configs.recommended,
  {
    plugins: { '@stylistic': stylistic },
    rules: {
      '@stylistic/semi': ['error', 'always'],
      '@stylistic/quotes': ['error', 'single'],
      '@stylistic/space-before-function-paren': ['error', 'always']
    }
  },
  {
    files: ['art/**/*.js', 'art/**/*.mjs'],
    languageOptions: { globals: { console: 'readonly', document: 'readonly', location: 'readonly', process: 'readonly', URL: 'readonly', URLSearchParams: 'readonly', window: 'readonly' } }
  }
);
