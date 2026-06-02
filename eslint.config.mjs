import nextCoreWebVitals from 'eslint-config-next/core-web-vitals';
import nextTypescript from 'eslint-config-next/typescript';

// eslint-config-next 16 ships native flat configs, imported directly.
const eslintConfig = [
  ...nextCoreWebVitals,
  ...nextTypescript,
  {
    // Inherited codebase: these rules fire pervasively and are not
    // correctness blockers. Kept as warnings so they stay visible while
    // CI gates on real errors. Address incrementally:
    //  - no-explicit-any: ~107 hits, broad `any` usage to be typed over time.
    //  - rules-of-hooks: false positives on server helpers named
    //    `usePostgresApi*` (not React hooks); rename those over time.
    //  - no-html-link-for-pages: intentional <a> for the RSS feed route.
    //  - react-hooks/{static-components,set-state-in-effect,refs,purity}:
    //    new React-Compiler safety rules in eslint-config-next 16; ~120 hits
    //    in inherited components, to be refactored incrementally.
    rules: {
      '@typescript-eslint/no-explicit-any': 'warn',
      'react-hooks/rules-of-hooks': 'warn',
      '@next/next/no-html-link-for-pages': 'warn',
      'react-hooks/static-components': 'warn',
      'react-hooks/set-state-in-effect': 'warn',
      'react-hooks/refs': 'warn',
      'react-hooks/purity': 'warn',
      'react-hooks/immutability': 'warn',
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
