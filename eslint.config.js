// eslint.config.js
/* global URL */

import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import { includeIgnoreFile } from '@eslint/config-helpers';
import tseslint from 'typescript-eslint';
import svelte from 'eslint-plugin-svelte';
import prettier from 'eslint-config-prettier';
import { fileURLToPath } from 'node:url';
import unusedImports from 'eslint-plugin-unused-imports';

const gitignore = fileURLToPath(new URL('.gitignore', import.meta.url));

const extraFileExtensions = ['.svelte'];

const parserOptions = {
  projectService: {
    allowDefaultProject: ['eslint.config.js'],
  },
  tsconfigRootDir: import.meta.dirname,
  extraFileExtensions,
};

export default defineConfig(
  includeIgnoreFile(gitignore),
  globalIgnores(['src-tauri/']),

  // JS / TS / .svelte.ts
  {
    files: ['**/*.{js,mjs,cjs,ts,mts,cts}'],

    extends: [js.configs.recommended, tseslint.configs.recommendedTypeChecked],

    languageOptions: {
      parserOptions,
    },
  },

  {
    plugins: {
      'unused-imports': unusedImports,
    },
    rules: {
      'no-unused-vars': 'off',
      'unused-imports/no-unused-imports': 'error',
      '@typescript-eslint/no-unused-vars': [
        'warn',
        { argsIgnorePattern: '^_' },
      ],
      '@typescript-eslint/no-explicit-any': ['off'], // it pmo
      'unused-imports/no-unused-vars': [
        'warn',
        {
          vars: 'all',
          varsIgnorePattern: '^_',
          args: 'after-used',
          argsIgnorePattern: '^_',
        },
      ],
    },
  },

  // Actual .svelte components
  {
    files: ['**/*.svelte'],

    extends: [
      tseslint.configs.recommendedTypeChecked,
      svelte.configs.recommended,
    ],

    languageOptions: {
      parserOptions: {
        ...parserOptions,

        // Used by svelte-eslint-parser for <script lang="ts">
        parser: tseslint.parser,
      },
    },
  },
  prettier,
  {
    files: ['*.config.js', '*.config.ts'],
    ...tseslint.configs.disableTypeChecked,
  },
);
