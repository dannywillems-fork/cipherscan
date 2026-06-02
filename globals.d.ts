// Ambient declarations for side-effect style imports.
// TypeScript 6 requires a module declaration for `import './x.css'` style
// side-effect imports; Next.js handles the actual CSS at build time.
declare module '*.css';
declare module '*.scss';
declare module '*.sass';
