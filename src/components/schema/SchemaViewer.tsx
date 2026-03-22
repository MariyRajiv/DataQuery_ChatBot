import { Database, Search, Plus, Trash2, X, Brain } from 'lucide-react';
import { useState } from 'react';
import { TableNode } from './TableNode';
import { useSchema, Table, Column } from '../../hooks/useSchema';
import { useMemory } from '../../hooks/useMemory';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../../utils/cn';

export const SchemaViewer = () => {
  const { schema, addTable, removeTable, addColumn } = useSchema();
  const { memories, removeMemory, clearMemories } = useMemory();
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<'schema' | 'memory'>('schema');
  const [isAddingTable, setIsAddingTable] = useState(false);
  const [newTableName, setNewTableName] = useState('');
  const [newTableColumns, setNewTableColumns] = useState<Column[]>([
    { name: 'id', type: 'INT', primaryKey: true }
  ]);

  const filteredSchema = schema.filter((table) =>
    table.name.toLowerCase().includes(search.toLowerCase()) ||
    table.columns.some((col) => col.name.toLowerCase().includes(search.toLowerCase()))
  );

  const handleAddColumn = () => {
    setNewTableColumns([...newTableColumns, { name: '', type: 'VARCHAR(50)' }]);
  };

  const handleColumnChange = (index: number, field: keyof Column, value: any) => {
    const updated = [...newTableColumns];
    updated[index] = { ...updated[index], [field]: value };
    setNewTableColumns(updated);
  };

  const handleRemoveColumn = (index: number) => {
    setNewTableColumns(newTableColumns.filter((_, i) => i !== index));
  };

  const handleCreateTable = () => {
    if (!newTableName.trim()) return;
    addTable({
      name: newTableName.trim(),
      columns: newTableColumns.filter(col => col.name.trim() !== '')
    });
    setNewTableName('');
    setNewTableColumns([{ name: 'id', type: 'INT', primaryKey: true }]);
    setIsAddingTable(false);
  };

  return (
    <div className="flex h-full flex-col border-r border-zinc-200 bg-[var(--bg-sidebar)] transition-colors dark:border-zinc-800">
      {/* Tabs */}
      <div className="flex border-b border-zinc-200 dark:border-zinc-800">
        <button
          onClick={() => setActiveTab('schema')}
          className={cn(
            "flex-1 py-3 font-mono text-[10px] font-bold uppercase tracking-wider transition-all",
            activeTab === 'schema' 
              ? "border-b-2 border-[var(--accent)] text-[var(--accent)]" 
              : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
          )}
        >
          Schema
        </button>
        <button
          onClick={() => setActiveTab('memory')}
          className={cn(
            "flex-1 py-3 font-mono text-[10px] font-bold uppercase tracking-wider transition-all",
            activeTab === 'memory' 
              ? "border-b-2 border-[var(--accent)] text-[var(--accent)]" 
              : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
          )}
        >
          Memory
        </button>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'schema' ? (
          <motion.div
            key="schema"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            className="flex flex-1 flex-col overflow-hidden"
          >
            <div className="flex items-center justify-between p-4">
              <div className="flex items-center space-x-2">
                <Database className="h-4 w-4 text-[var(--accent)]" />
                <h2 className="font-mono text-[10px] font-bold text-[var(--text-main)] uppercase tracking-wider">
                  Database Schema
                </h2>
              </div>
              <button 
                onClick={() => setIsAddingTable(true)}
                className="rounded-md p-1.5 text-[var(--text-muted)] transition-colors hover:bg-zinc-200 hover:text-[var(--accent)] dark:hover:bg-zinc-900"
                title="Add Table"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
            
            <div className="px-4 pb-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
                <input
                  type="text"
                  placeholder="Search tables..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-md border border-zinc-200 bg-[var(--bg-card)] py-2 pl-9 pr-4 font-mono text-xs text-[var(--text-main)] transition-colors focus:border-[var(--accent)] focus:outline-none dark:border-zinc-800"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 pt-0 custom-scrollbar">
              <div className="space-y-1">
                <p className="mb-4 font-mono text-[10px] text-[var(--text-muted)] uppercase tracking-widest">
                  Banking_v2_Production
                </p>
                {filteredSchema.map((table) => (
                  <div key={table.name} className="group relative">
                    <TableNode {...table} />
                    <button 
                      onClick={() => removeTable(table.name)}
                      className="absolute right-2 top-2 hidden rounded p-1 text-zinc-400 hover:bg-red-500/10 hover:text-red-500 group-hover:block dark:text-zinc-600"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
                {filteredSchema.length === 0 && (
                  <p className="py-4 text-center font-mono text-xs text-zinc-400 italic dark:text-zinc-600">
                    No tables found matching "{search}"
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="memory"
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            className="flex flex-1 flex-col overflow-hidden"
          >
            <div className="flex items-center justify-between p-4">
              <div className="flex items-center space-x-2">
                <Brain className="h-4 w-4 text-[var(--accent)]" />
                <h2 className="font-mono text-[10px] font-bold text-[var(--text-main)] uppercase tracking-wider">
                  Contextual Memory
                </h2>
              </div>
              <button 
                onClick={clearMemories}
                className="rounded-md p-1.5 text-[var(--text-muted)] transition-colors hover:bg-zinc-200 hover:text-red-500 dark:hover:bg-zinc-900"
                title="Clear All Memories"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 pt-0 custom-scrollbar">
              <p className="mb-4 font-mono text-[10px] text-[var(--text-muted)] uppercase tracking-widest leading-relaxed">
                Key facts learned from previous sessions. These are passed to the AI to maintain context.
              </p>
              
              {memories.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <Brain className="mb-3 h-8 w-8 text-zinc-200 dark:text-zinc-800" />
                  <p className="font-mono text-[10px] text-[var(--text-muted)]">
                    No memories stored yet. The AI will save important facts as you chat.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {memories.map((memory) => (
                    <div 
                      key={memory.id} 
                      className="group relative rounded-lg border border-[var(--border-main)] bg-[var(--bg-card)] p-3 transition-all hover:border-[var(--accent)]"
                    >
                      <p className="font-mono text-xs text-[var(--text-main)] leading-relaxed">
                        {memory.content}
                      </p>
                      <div className="mt-2 flex items-center justify-between">
                        <span className="font-mono text-[8px] text-[var(--text-muted)]">
                          {new Date(memory.timestamp).toLocaleDateString()}
                        </span>
                        <button 
                          onClick={() => removeMemory(memory.id)}
                          className="hidden text-zinc-400 hover:text-red-500 group-hover:block"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      <div className="border-t border-zinc-200 p-4 dark:border-zinc-800">
        <div className="flex items-center justify-between rounded-md bg-[var(--bg-input)] p-2">
          <div className="flex items-center space-x-2">
            <div className="h-2 w-2 animate-pulse rounded-full bg-[var(--accent)]" />
            <span className="font-mono text-[10px] text-[var(--text-muted)] uppercase">Connected</span>
          </div>
          <span className="font-mono text-[10px] text-[var(--text-muted)] opacity-60">PostgreSQL 15.4</span>
        </div>
      </div>

      {/* Add Table Modal */}
      <AnimatePresence>
        {isAddingTable && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm dark:bg-black/60">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md rounded-xl border border-[var(--border-main)] bg-[var(--bg-card)] p-6 shadow-2xl dark:border-zinc-800"
            >
              <div className="mb-6 flex items-center justify-between">
                <h3 className="font-mono text-sm font-bold text-[var(--text-main)] uppercase tracking-wider">
                  Create New Table
                </h3>
                <button 
                  onClick={() => setIsAddingTable(false)}
                  className="text-[var(--text-muted)] hover:text-[var(--text-main)]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="mb-1.5 block font-mono text-[10px] font-bold text-[var(--text-muted)] uppercase">
                    Table Name
                  </label>
                  <input
                    type="text"
                    value={newTableName}
                    onChange={(e) => setNewTableName(e.target.value)}
                    placeholder="e.g. Products"
                    className="w-full rounded-md border border-[var(--border-main)] bg-[var(--bg-input)] px-3 py-2 font-mono text-xs text-[var(--text-main)] focus:border-[var(--accent)] focus:outline-none dark:border-zinc-800"
                  />
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <label className="font-mono text-[10px] font-bold text-[var(--text-muted)] uppercase">
                      Columns
                    </label>
                    <button 
                      onClick={handleAddColumn}
                      className="flex items-center space-x-1 font-mono text-[10px] text-[var(--accent)] hover:opacity-80"
                    >
                      <Plus className="h-3 w-3" />
                      <span>Add Column</span>
                    </button>
                  </div>
                  
                  <div className="max-h-48 space-y-2 overflow-y-auto pr-2 custom-scrollbar">
                    {newTableColumns.map((col, index) => (
                      <div key={index} className="flex items-center space-x-2">
                        <input
                          type="text"
                          value={col.name}
                          onChange={(e) => handleColumnChange(index, 'name', e.target.value)}
                          placeholder="Name"
                          className="flex-1 rounded-md border border-[var(--border-main)] bg-[var(--bg-input)] px-2 py-1.5 font-mono text-[10px] text-[var(--text-main)] focus:border-[var(--accent)] focus:outline-none dark:border-zinc-800"
                        />
                        <select
                          value={col.type}
                          onChange={(e) => handleColumnChange(index, 'type', e.target.value)}
                          className="rounded-md border border-[var(--border-main)] bg-[var(--bg-input)] px-2 py-1.5 font-mono text-[10px] text-[var(--text-main)] focus:border-[var(--accent)] focus:outline-none dark:border-zinc-800"
                        >
                          <option value="INT">INT</option>
                          <option value="VARCHAR(50)">VARCHAR(50)</option>
                          <option value="VARCHAR(100)">VARCHAR(100)</option>
                          <option value="DECIMAL(15,2)">DECIMAL</option>
                          <option value="TIMESTAMP">TIMESTAMP</option>
                          <option value="DATE">DATE</option>
                          <option value="BOOLEAN">BOOLEAN</option>
                        </select>
                        <button 
                          onClick={() => handleRemoveColumn(index)}
                          className="text-[var(--text-muted)] hover:text-red-500"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4">
                  <button
                    onClick={handleCreateTable}
                    disabled={!newTableName.trim()}
                    className="w-full rounded-md bg-[var(--accent)] py-2 font-mono text-xs font-bold text-white transition-colors hover:opacity-90 disabled:opacity-50"
                  >
                    Create Table
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
