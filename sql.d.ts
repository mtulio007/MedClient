declare module 'sql.js' {
  const initSqlJs: (options?: any) => Promise<{
    Database: new (data?: Uint8Array) => {
      run(sql: string, params?: any[]): void;
      exec(sql: string): any[][];
      prepare(sql: string): {
        bind(params: any[]): void;
        step(): boolean;
        getAsObject(): any;
        free(): void;
      };
      export(): Uint8Array;
    };
  }>;
  export default initSqlJs;
}
