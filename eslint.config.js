import eslint from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
    {
        ignores: [
            '_archive',
            'dist',
            'node_modules',
            'build',
            'coverage',
            'src-tauri/target*',
            '**/patch*.js',
            '**/*.cjs',
        ],
    },
    eslint.configs.recommended,
    ...tseslint.configs.recommended,
    {
        files: ['src/**/*.{ts,tsx}'],
        languageOptions: {
            ecmaVersion: 2022,
            sourceType: 'module',
            globals: {
                ...globals.browser,
                ...globals.es2022,
            },
        },
        plugins: {
            'react-hooks': reactHooks,
        },
        rules: {
            ...reactHooks.configs.flat['recommended-latest'].rules,
            '@typescript-eslint/no-explicit-any': 'error',
            '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
            // Les tables de données locales utilisent des invariants vérifiés au build.
            '@typescript-eslint/no-non-null-assertion': 'off',
            // React Doctor audite séparément les synchronisations d'état problématiques.
            'react-hooks/set-state-in-effect': 'off',
            'no-console': ['error', { allow: ['warn', 'error'] }],
        },
    },
    {
        files: ['figma-plugin/code.js'],
        languageOptions: {
            ecmaVersion: 2022,
            sourceType: 'script',
            globals: {
                ...globals.browser,
                __html__: 'readonly',
                figma: 'readonly',
            },
        },
    },
    {
        files: ['scripts/**/*.{js,mjs}'],
        languageOptions: {
            ecmaVersion: 2022,
            sourceType: 'module',
            globals: globals.node,
        },
    }
);
