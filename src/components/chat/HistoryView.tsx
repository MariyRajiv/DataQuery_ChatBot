import { motion } from 'motion/react';
import { MessageSquare, Calendar, Trash2, X, Clock } from 'lucide-react';
import { ChatSession } from '../../types';
import { cn } from '../../utils/cn';

interface HistoryViewProps {
  sessions: ChatSession[];
  onSelect: (session: ChatSession) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}

export const HistoryView = ({ sessions, onSelect, onDelete, onClose }: HistoryViewProps) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="relative h-full max-h-[95vh] sm:max-h-[80vh] w-full max-w-5xl overflow-hidden rounded-xl sm:rounded-2xl border border-[var(--border-main)] bg-[var(--bg-main)] shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--border-main)] p-4 sm:p-6">
          <div className="flex items-center space-x-3">
            <div className="flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-lg sm:rounded-xl bg-[var(--accent-muted)] text-[var(--accent)]">
              <MessageSquare className="h-5 w-5 sm:h-6 sm:w-6" />
            </div>
            <div>
              <h2 className="font-mono text-base sm:text-lg font-bold text-[var(--text-main)] uppercase tracking-tight">
                Chat History
              </h2>
              <p className="font-mono text-[9px] sm:text-[10px] text-[var(--text-muted)] uppercase">
                {sessions.length} Saved Sessions
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 sm:p-2 text-[var(--text-muted)] transition-colors hover:bg-zinc-100 hover:text-[var(--text-main)] dark:hover:bg-zinc-900"
          >
            <X className="h-5 w-5 sm:h-6 sm:w-6" />
          </button>
        </div>

        {/* Grid */}
        <div className="h-full overflow-y-auto p-4 sm:p-6 pb-24 custom-scrollbar">
          {sessions.length === 0 ? (
            <div className="flex h-64 flex-col items-center justify-center text-center">
              <MessageSquare className="mb-4 h-10 w-10 sm:h-12 sm:w-12 text-zinc-300 dark:text-zinc-800" />
              <p className="font-mono text-xs sm:text-sm text-[var(--text-muted)]">No chat history found.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {sessions.map((session) => (
                <motion.div
                  key={session.id}
                  whileHover={{ y: -4 }}
                  className="group relative flex flex-col overflow-hidden rounded-lg sm:rounded-xl border border-[var(--border-main)] bg-[var(--bg-card)] p-3 sm:p-4 transition-all hover:border-[var(--accent)] hover:shadow-lg"
                >
                  <div className="mb-2 sm:mb-3 flex items-start justify-between">
                    <div className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-lg bg-zinc-100 text-zinc-500 dark:bg-zinc-800">
                      <MessageSquare className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete(session.id);
                      }}
                      className="rounded-md p-1 text-zinc-400 sm:opacity-0 transition-all hover:bg-red-50 hover:text-red-500 group-hover:opacity-100 dark:hover:bg-red-950/30"
                    >
                      <Trash2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    </button>
                  </div>

                  <button
                    onClick={() => onSelect(session)}
                    className="flex flex-1 flex-col text-left"
                  >
                    <h3 className="mb-2 line-clamp-2 font-mono text-xs sm:text-sm font-bold text-[var(--text-main)] leading-tight">
                      {session.name}
                    </h3>
                    <div className="mt-auto flex items-center space-x-3">
                      <div className="flex items-center space-x-1 font-mono text-[9px] sm:text-[10px] text-[var(--text-muted)]">
                        <Calendar className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                        <span>{new Date(session.timestamp).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center space-x-1 font-mono text-[9px] sm:text-[10px] text-[var(--text-muted)]">
                        <Clock className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                        <span>{session.messages.length} msgs</span>
                      </div>
                    </div>
                  </button>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};
