import { useState } from 'react';
import { ChevronDown, ChevronRight, Database, Key, Link } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../../utils/cn';

interface Column {
  name: string;
  type: string;
  primaryKey?: boolean;
  foreignKey?: string;
}

interface TableNodeProps {
  name: string;
  columns: Column[];
}

export const TableNode = ({ name, columns }: TableNodeProps) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="mb-2 overflow-hidden rounded-md border border-[var(--border-main)] bg-[var(--bg-card)] transition-colors hover:border-zinc-300 dark:hover:border-zinc-700">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex w-full items-center justify-between px-3 py-2 text-left transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
      >
        <div className="flex items-center space-x-2">
          <Database className="h-4 w-4 text-[var(--accent)]" />
          <span className="font-mono text-sm font-medium text-[var(--text-main)]">{name}</span>
        </div>
        {isOpen ? (
          <ChevronDown className="h-4 w-4 text-[var(--text-muted)]" />
        ) : (
          <ChevronRight className="h-4 w-4 text-[var(--text-muted)]" />
        )}
      </button>
      
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="border-t border-[var(--border-main)] bg-[var(--bg-sidebar)] px-3 py-2">
              {columns.map((col) => (
                <div key={col.name} className="flex items-center justify-between py-1">
                  <div className="flex items-center space-x-2">
                    {col.primaryKey ? (
                      <Key className="h-3 w-3 text-amber-600 dark:text-amber-500" />
                    ) : col.foreignKey ? (
                      <Link className="h-3 w-3 text-blue-600 dark:text-blue-500" />
                    ) : (
                      <div className="w-3" />
                    )}
                    <span className="font-mono text-xs text-[var(--text-main)]">{col.name}</span>
                  </div>
                  <span className="font-mono text-[10px] text-[var(--text-muted)] uppercase">
                    {col.type}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
