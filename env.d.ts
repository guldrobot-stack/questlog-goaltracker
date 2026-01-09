
interface ImportMetaEnv {
  readonly API_KEY: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare namespace NodeJS {
  interface ProcessEnv {
    API_KEY: string;
    NODE_ENV: 'development' | 'production' | 'test';
  }
}

// Fix: Changed 'process' variable declaration to match the expected 'Process' type 
// to resolve the 'Subsequent variable declarations must have the same type' error. 
// This ensures compatibility with existing global definitions (e.g. from @types/node).
declare var process: Process;
