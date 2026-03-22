// src/utils/queryExecutor.ts
import alasql from 'alasql';
import { MOCK_DATA } from '../data/mockData';

// Initialize tables in alasql
Object.entries(MOCK_DATA).forEach(([tableName, data]) => {
  alasql(`CREATE TABLE IF NOT EXISTS ${tableName}`);
  alasql(`DELETE FROM ${tableName}`);
  alasql.tables[tableName].data = data;
});

export interface QueryResult {
  columns: string[];
  rows: any[];
  error?: string;
  executionTime: number;
}

export const executeSQL = async (sql: string): Promise<QueryResult> => {
  const startTime = performance.now();
  try {
    const cleanSql = sql.trim();
    const upperSql = cleanSql.toUpperCase();

    // Detect DAX queries (CALCULATE, SUMX, FILTER, Table[Column])
    const isDAX =
      upperSql.includes('CALCULATE') ||
      upperSql.includes('SUMX') ||
      upperSql.includes('FILTER') ||
      /\w+\[\w+\]/.test(cleanSql);

    if (isDAX) {
      return {
        columns: ['Info'],
        rows: [{
          Info: "⚠️ This looks like a DAX query. Execution is not supported in the browser SQL engine. Use SQL for execution."
        }],
        executionTime: 0
      };
    }

    // 🔹 Unsupported SQL features in browser
    const unsupportedFeatures = [
      { pattern: 'EXPLAIN ANALYZE', message: "The 'EXPLAIN ANALYZE' command is not supported in-browser. Remove it to run your query." },
      { pattern: 'ANALYZE ', message: "The 'ANALYZE' command is not supported in-browser." },
      { pattern: 'INCLUDE (', message: "The 'INCLUDE' clause in indexes is not supported in-browser." },
      { pattern: 'PARTITION BY', message: "Window functions with 'PARTITION BY' have limited support in-browser." },
      { pattern: 'VACUUM', message: "The 'VACUUM' command is not supported in-browser." }
    ];

    for (const feature of unsupportedFeatures) {
      if (upperSql.includes(feature.pattern)) {
        return {
          columns: [],
          rows: [],
          error: feature.message,
          executionTime: 0
        };
      }
    }

    // Execute SQL
    let result;
    if (cleanSql.includes(';')) {
      // Multiple statements
      result = alasql(cleanSql);
      if (Array.isArray(result) && Array.isArray(result[0])) {
        const selectResult = result.find(r => Array.isArray(r) && r.length > 0 && typeof r[0] === 'object');
        result = selectResult || result[result.length - 1];
      }
    } else {
      result = alasql(cleanSql);
    }

    const endTime = performance.now();
    const executionTime = Math.round(endTime - startTime);

    // Format result
    if (Array.isArray(result) && result.length > 0 && typeof result[0] === 'object') {
      const columns = Object.keys(result[0]);
      return { columns, rows: result, executionTime };
    } else if (Array.isArray(result)) {
      return { columns: [], rows: [], executionTime };
    } else {
      return {
        columns: ['Result'],
        rows: [{ Result: typeof result === 'number' ? `${result} rows affected` : String(result) }],
        executionTime
      };
    }
  } catch (error: any) {
    const endTime = performance.now();
    return {
      columns: [],
      rows: [],
      error: error.message || 'Unknown error occurred during execution',
      executionTime: Math.round(endTime - startTime)
    };
  }
};