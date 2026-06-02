import { FlatCompat } from '@eslint/eslintrc';

const compat = new FlatCompat({ baseDirectory: import.meta.dirname });

const eslintConfig = [
  ...compat.extends('next/core-web-vitals', 'next/typescript'),
  {
    // Inherited codebase: these rules fire pervasively and are not
    // correctness blockers. Kept as warnings so they stay visible while
    // CI gates on real errors. Address incrementally:
    //  - no-explicit-any: ~107 hits, broad `any` usage to be typed over time.
    //  - rules-of-hooks: false positives on server helpers named
    //    `usePostgresApi*` (not React hooks); rename those over time.
    //  - no-html-link-for-pages: intentional <a> for the RSS feed route.
    rules: {
      '@typescript-eslint/no-explicit-any': 'warn',
      'react-hooks/rules-of-hooks': 'warn',
      '@next/next/no-html-link-for-pages': 'warn',
    },
  },
  {
    ignores: [
      '.next/**', 'out/**', 'build/**', 'node_modules/**',
      'public/**', 'wasm/**', 'packages/**', 'server/**',
    ],
  },
];

export default eslintConfig;
