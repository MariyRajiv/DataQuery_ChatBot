import ReactMarkdown from 'react-markdown';
import { User, Bot, Check, Copy } from 'lucide-react';
import { CodeBlock } from '../ui/CodeBlock';
import { QueryResult } from './QueryResult';
import { cn } from '../../utils/cn';
import { useState } from 'react';
import { executeSQL, QueryResult as QueryResultType } from '../../utils/queryExecutor';
import { useCopyToClipboard } from '../../hooks/useCopyToClipboard';
import { useRef } from 'react';

interface ChatBubbleProps {
  role: 'user' | 'model';
  content: string;
  timestamp: number;
}

export const ChatBubble = ({ role, content, timestamp }: ChatBubbleProps) => {
  const isModel = role === 'model';
  const [queryResult, setQueryResult] = useState<QueryResultType | null>(null);
  const { copiedText, copy } = useCopyToClipboard();
  const resultRef = useRef<HTMLDivElement>(null);

  const handleRunQuery = async (sql: string) => {
    const result = await executeSQL(sql);
    setQueryResult(result);
    
    // Scroll to result after it renders
    setTimeout(() => {
      resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 100);
  };

  return (
    <div
      className={cn(
        'flex w-full mb-6 px-4',
        isModel ? 'justify-start' : 'justify-end'
      )}
    >
      <div
        className={cn(
          'flex space-x-2 sm:space-x-3',
          isModel ? 'w-full flex-row' : 'max-w-[90%] sm:max-w-[75%] flex-row-reverse space-x-reverse'
        )}
      >
        <div className="flex-shrink-0 mt-1">
          <div
            className={cn(
              'flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full border shadow-sm',
              isModel
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-500'
                : 'border-blue-500/30 bg-blue-500/10 text-blue-500'
            )}
          >
            {isModel ? <Bot className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> : <User className="h-3.5 w-3.5 sm:h-4 sm:w-4" />}
          </div>
        </div>
        
        <div className={cn(
          'flex flex-col min-w-0 group',
          isModel ? 'flex-1 items-start' : 'items-end'
        )}>
          <div className="flex items-center space-x-2 mb-1 px-1">
            <span className="font-mono text-[9px] sm:text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider">
              {isModel ? 'Co-Pilot' : 'You'}
            </span>
            <span className="font-mono text-[8px] sm:text-[9px] text-[var(--text-muted)] opacity-70">
              {new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
          
          <div
            className={cn(
              'relative px-3 py-2 sm:px-4 sm:py-3 rounded-xl sm:rounded-2xl shadow-sm border transition-all duration-200 w-full overflow-hidden break-words',
              isModel
                ? 'bg-[var(--bg-card)] border-[var(--border-main)] text-[var(--text-main)] rounded-tl-none'
                : 'bg-blue-600/10 border-blue-500/20 text-[var(--text-main)] rounded-tr-none'
            )}
          >
            <div className="prose max-w-none prose-p:leading-relaxed prose-pre:p-0 prose-sm dark:prose-invert">
              <ReactMarkdown
                components={{
                  code({ node, inline, className, children, ...props }: any) {
                    const match = /language-(\w+)/.exec(className || '');
                    return !inline && match ? (
                      <CodeBlock
                        language={match[1]}
                        value={String(children).replace(/\n$/, '')}
                        onRun={handleRunQuery}
                      />
                    ) : (
                      <code
                        className={cn(
                          'rounded bg-[var(--bg-input)] px-1.5 py-0.5 font-mono text-xs text-[var(--accent)]',
                          className
                        )}
                        {...props}
                      >
                        {children}
                      </code>
                    );
                  },
                }}
              >
                {content}
              </ReactMarkdown>
            </div>
            {queryResult && (
              <div ref={resultRef} className="mt-4 animate-in fade-in slide-in-from-top-2 duration-300">
                <QueryResult result={queryResult} />
              </div>
            )}
            
            <div className="mt-2 flex justify-end">
              <button
                onClick={() => copy(content)}
                className="flex items-center space-x-1 text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                title="Copy message"
              >
                {copiedText ? (
                  <Check className="h-3 w-3 text-emerald-500" />
                ) : (
                  <Copy className="h-3 w-3" />
                )}
                <span className="font-mono text-[8px] uppercase tracking-tighter">
                  {copiedText ? 'Copied' : 'Copy'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
