/**
 * Type declarations for packages without @types
 */

declare module 'better-sqlite3' {
  interface Database {
    prepare(sql: string): Statement;
    pragma(pragma: string): any;
    close(): void;
    transaction<T>(fn: () => T): () => T;
  }

  interface Statement {
    run(...params: any[]): any;
    get(...params: any[]): any;
    all(...params: any[]): any[];
  }

  export = class Database {
    constructor(path: string);
    prepare(sql: string): Statement;
    pragma(pragma: string): any;
    close(): void;
    transaction<T>(fn: () => T): () => T;
  };
}

declare module 'pg' {
  export interface QueryResult<T = any> {
    rows: T[];
    rowCount: number;
  }

  export interface PoolClient {
    query<T = any>(sql: string, values?: any[]): Promise<QueryResult<T>>;
    release(): void;
  }

  export class Pool {
    constructor(config?: any);
    query<T = any>(sql: string, values?: any[]): Promise<QueryResult<T>>;
    connect(): Promise<PoolClient>;
    end(): Promise<void>;
  }

  export = { Pool };
}

declare module 'uuid' {
  export function v4(): string;
}
