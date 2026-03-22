import { Code2, FileSearch, Zap } from 'lucide-react';
import { motion } from 'motion/react';

interface EmptyStateProps {
  onAction: (action: string) => void;
}

export const EmptyState = ({ onAction }: EmptyStateProps) => {
  const suggestions = [
    {
      icon: <Zap className="h-4 w-4 text-amber-500" />,
      label: "Optimize a Query",
      prompt: "I have a slow query joining Customers and Transactions. How can I optimize it for PostgreSQL?"
    },
    {
      icon: <FileSearch className="h-4 w-4 text-blue-500" />,
      label: "Explain a DAX Measure",
      prompt: "Explain this DAX measure: CALCULATE(SUM(Transactions[Amount]), FILTER(ALL(Transactions), Transactions[Date] <= MAX(Transactions[Date])))"
    },
    {
      icon: <Code2 className="h-4 w-4 text-emerald-500" />,
      label: "Fix Syntax Error",
      prompt: "I'm getting a syntax error in my SQL window function. Can you check this: SELECT name, SUM(amount) OVER (PARTITION BY id ORDER BY date) FROM transactions"
    }
  ];

  return (
    <div className="flex h-full flex-col items-center justify-center p-8 text-center bg-[var(--bg-main)] transition-colors">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="mb-8"
      >
        <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--accent-muted)] text-[var(--accent)]">
          <Code2 className="h-10 w-10" />
        </div>
        <h1 className="mb-2 font-mono text-2xl font-bold text-[var(--text-main)] uppercase tracking-tighter">
          Data Query Co-Pilot
        </h1>
        <p className="mx-auto max-w-md font-mono text-sm text-[var(--text-muted)]">
          Your specialized pair-programmer for SQL and DAX. 
          I analyze your schema and let you <strong>run queries</strong> directly in the browser.
        </p>
      </motion.div>

      <div className="grid w-full max-w-2xl gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-3">
        {suggestions.map((s, i) => (
          <motion.button
            key={s.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            onClick={() => onAction(s.prompt)}
            className="flex flex-row sm:flex-col items-center sm:justify-center rounded-xl border border-zinc-200 bg-white p-4 sm:p-6 transition-all hover:border-emerald-500/50 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/50 dark:hover:bg-zinc-800"
          >
            <div className="mr-4 sm:mr-0 sm:mb-3 rounded-lg bg-zinc-100 p-2 dark:bg-zinc-950">
              {s.icon}
            </div>
            <span className="font-mono text-[10px] sm:text-xs font-bold text-zinc-700 uppercase tracking-wider dark:text-zinc-300 text-left sm:text-center">
              {s.label}
            </span>
          </motion.button>
        ))}
      </div>
    </div>
  );
};
