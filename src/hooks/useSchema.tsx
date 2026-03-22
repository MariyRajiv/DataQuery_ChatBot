import React, { createContext, useContext, useState, ReactNode } from 'react';
import initialSchema from '../data/mockBankingSchema.json';

export interface Column {
  name: string;
  type: string;
  primaryKey?: boolean;
  foreignKey?: string;
}

export interface Table {
  name: string;
  columns: Column[];
}

interface SchemaContextType {
  schema: Table[];
  addTable: (table: Table) => void;
  addColumn: (tableName: string, column: Column) => void;
  removeTable: (tableName: string) => void;
}

const SchemaContext = createContext<SchemaContextType | undefined>(undefined);

export const SchemaProvider = ({ children }: { children: ReactNode }) => {
  const [schema, setSchema] = useState<Table[]>(initialSchema as Table[]);

  const addTable = (table: Table) => {
    setSchema((prev) => [...prev, table]);
  };

  const addColumn = (tableName: string, column: Column) => {
    setSchema((prev) =>
      prev.map((table) =>
        table.name === tableName
          ? { ...table, columns: [...table.columns, column] }
          : table
      )
    );
  };

  const removeTable = (tableName: string) => {
    setSchema((prev) => prev.filter((table) => table.name !== tableName));
  };

  return (
    <SchemaContext.Provider value={{ schema, addTable, addColumn, removeTable }}>
      {children}
    </SchemaContext.Provider>
  );
};

export const useSchema = () => {
  const context = useContext(SchemaContext);
  if (!context) {
    throw new Error('useSchema must be used within a SchemaProvider');
  }
  return context;
};
