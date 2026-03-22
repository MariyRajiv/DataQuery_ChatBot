import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Check, Copy, Play } from 'lucide-react';
import { useCopyToClipboard } from '../../hooks/useCopyToClipboard';
import { Button } from './Button';

interface CodeBlockProps {
  language: string;
  value: string;
  onRun?: (code: string) => void;
}

export const CodeBlock = ({ language, value, onRun }: CodeBlockProps) => {
  const { copiedText, copy } = useCopyToClipboard();
  
  const isSQL = language.toLowerCase() === 'sql';
  const isDAX = language.toLowerCase() === 'dax';
  
  // Check if the SQL is likely to run in AlaSQL
  const checkIsRunnable = (code: string) => {
    if (!isSQL && !isDAX) return false;
    if (isDAX) return true; // DAX is mostly for display/explanation here
    
    const upperCode = code.toUpperCase();
    const unsupported = ['EXPLAIN ANALYZE', 'ANALYZE ', 'INCLUDE (', 'PARTITION BY', 'VACUUM'];
    return !unsupported.some(pattern => upperCode.includes(pattern));
  };

  const isRunnable = checkIsRunnable(value);

  return (
    <div className="group relative my-4 overflow-hidden rounded-lg border border-[var(--border-main)] bg-zinc-950 dark:border-zinc-800">
      <div className="flex items-center justify-between border-b border-zinc-800 bg-zinc-900/50 px-4 py-2">
        <span className="font-mono text-[10px] font-bold text-zinc-500 uppercase tracking-wider">
          {language}
        </span>
        <div className="flex items-center space-x-2">
          {isRunnable && onRun && (
            <button
              className="flex h-8 items-center space-x-2 rounded-md bg-emerald-500/10 px-3 text-emerald-500 transition-colors hover:bg-emerald-500/20 hover:text-emerald-400"
              onClick={() => onRun(value)}
              title="Run Query"
            >
              <Play className="h-3 w-3 fill-current" />
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider">Run</span>
            </button>
          )}
        </div>
      </div>
      <div className="overflow-x-auto">
        <SyntaxHighlighter
          language={language}
          style={vscDarkPlus}
          customStyle={{
            margin: 0,
            padding: '1.25rem',
            fontSize: '0.875rem',
            lineHeight: '1.5',
            backgroundColor: 'transparent',
          }}
          codeTagProps={{
            style: {
              fontFamily: 'var(--font-mono)',
            },
          }}
        >
          {value}
        </SyntaxHighlighter>
      </div>
      <div className="flex items-center justify-end border-t border-zinc-800 bg-zinc-900/30 px-4 py-1.5">
        <button
          className="flex items-center space-x-2 rounded-md px-2 py-1 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-100"
          onClick={() => copy(value)}
          title="Copy Code"
        >
          {copiedText ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-500" />
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-500">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider">Copy Code</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
