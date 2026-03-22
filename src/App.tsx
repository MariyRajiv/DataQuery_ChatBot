/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { SchemaViewer } from './components/schema/SchemaViewer';
import { ChatList } from './components/chat/ChatList';
import { ChatInput } from './components/chat/ChatInput';
import { EmptyState } from './components/chat/EmptyState';
import { HistoryView } from './components/chat/HistoryView';
import { useChat } from './hooks/useChat';
import { useHistory } from './hooks/useHistory';
import { Terminal, Database, MessageSquare, Sun, Moon, Menu, GripVertical, Plus, Globe, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { SchemaProvider, useSchema } from './hooks/useSchema';
import { useState, useEffect, useRef, useCallback } from 'react';
import { cn } from './utils/cn';
import { ChatSession, Language } from './types';

function ChatContainer() {
  const [selectedLanguage, setSelectedLanguage] = useState<Language>('English');
  const [currentSession, setCurrentSession] = useState<ChatSession | null>(null);
  const { messages, isLoading, loadingText, sendMessage, setMessages } = useChat(currentSession, selectedLanguage);
  const { sessions, saveSession, deleteSession } = useHistory();
  const { schema } = useSchema();
  
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth > 1024);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [sidebarWidth, setSidebarWidth] = useState(320);
  const isResizing = useRef(false);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth <= 1024) {
        setIsSidebarOpen(false);
      } else {
        setIsSidebarOpen(true);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const root = window.document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
      root.style.colorScheme = 'dark';
    } else {
      root.classList.remove('dark');
      root.style.colorScheme = 'light';
    }
  }, [isDarkMode]);

  const startResizing = useCallback(() => {
    isResizing.current = true;
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', stopResizing);
    document.body.style.cursor = 'col-resize';
  }, []);

  const stopResizing = useCallback(() => {
    isResizing.current = false;
    document.removeEventListener('mousemove', handleMouseMove);
    document.removeEventListener('mouseup', stopResizing);
    document.body.style.cursor = 'default';
  }, []);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isResizing.current) return;
    const newWidth = e.clientX;
    if (newWidth > 200 && newWidth < 600) {
      setSidebarWidth(newWidth);
    }
  }, []);

  const handleNewChat = () => {
    setCurrentSession(null);
    setMessages([]);
  };

  const handleSelectSession = (session: ChatSession) => {
    setCurrentSession(session);
    setMessages(session.messages);
    setIsHistoryOpen(false);
  };

  const handleSendMessage = async (content: string) => {
    const updatedMessages = await sendMessage(content, schema);
    if (updatedMessages) {
      const session: ChatSession = {
        id: currentSession?.id || Date.now().toString(),
        name: currentSession?.name || content.slice(0, 40) + (content.length > 40 ? '...' : ''),
        messages: updatedMessages,
        timestamp: Date.now(),
      };
      saveSession(session);
      setCurrentSession(session);
    }
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[var(--bg-main)] text-[var(--text-main)] transition-colors duration-300">
      {/* Sidebar - Schema Viewer */}
      <AnimatePresence mode="wait">
        {isSidebarOpen && (
          <>
            {/* Mobile Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSidebarOpen(false)}
              className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden"
            />
            
            <motion.aside 
              initial={{ x: -sidebarWidth, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -sidebarWidth, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 120 }}
              style={{ width: window.innerWidth < 1024 ? '85%' : sidebarWidth }}
              className="fixed inset-y-0 left-0 z-50 flex flex-shrink-0 flex-col overflow-hidden border-r border-zinc-200 bg-[var(--bg-sidebar)] dark:border-zinc-800 lg:relative lg:z-0"
            >
              <div className="flex items-center justify-between border-b border-zinc-200 p-4 dark:border-zinc-800">
                <button
                  onClick={handleNewChat}
                  className="flex flex-1 items-center justify-center space-x-2 rounded-lg bg-[var(--accent)] px-4 py-2 font-mono text-xs font-bold text-white shadow-sm transition-all hover:opacity-90 active:scale-95"
                >
                  <Plus className="h-4 w-4" />
                  <span>New Chat</span>
                </button>
                <button 
                  onClick={() => setIsSidebarOpen(false)}
                  className="ml-2 rounded-md p-2 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-900 lg:hidden"
                >
                  <Menu className="h-5 w-5" />
                </button>
              </div>

              <SchemaViewer />
              
              {/* Resize Handle - Desktop Only */}
              <div
                onMouseDown={startResizing}
                className="absolute right-0 top-0 hidden h-full w-1 cursor-col-resize transition-colors hover:bg-emerald-500/50 active:bg-emerald-500 lg:block"
              >
                <div className="absolute right-0 top-1/2 -translate-y-1/2 p-0.5 text-zinc-400 dark:text-zinc-600">
                  <GripVertical className="h-4 w-4" />
                </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Chat Area */}
      <main className="flex flex-1 flex-col relative overflow-hidden bg-[var(--bg-main)]">
        {/* Header */}
        <header className="flex h-14 items-center justify-between border-b border-zinc-200 bg-[var(--bg-main)] px-6 transition-colors dark:border-zinc-800">
          <div className="flex items-center space-x-3">
            <motion.button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="mr-2 rounded-md p-2 text-zinc-500 transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-900"
              title={isSidebarOpen ? "Hide Sidebar" : "Show Sidebar"}
              whileTap={{ scale: 0.9 }}
              animate={{ rotate: isSidebarOpen ? 0 : 90 }}
            >
              <Menu className="h-5 w-5" />
            </motion.button>
            <div className="flex h-8 w-8 items-center justify-center rounded bg-[var(--accent-muted)] text-[var(--accent)]">
              <Terminal className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-mono text-sm font-bold text-[var(--text-main)] uppercase tracking-wider">
                Query Co-Pilot
              </h1>
              <div className="flex items-center space-x-1">
                <div className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                <span className="font-mono text-[10px] text-[var(--text-muted)] uppercase">Active Session</span>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-2 sm:space-x-4">
            {/* Language Selector */}
            <div className="relative group">
              <div className="flex items-center space-x-2 rounded-md px-2 py-1.5 font-mono text-xs text-[var(--text-muted)] transition-colors hover:bg-zinc-100 hover:text-[var(--text-main)] dark:hover:bg-zinc-900 sm:px-3 cursor-pointer">
                <Globe className="h-4 w-4" />
                <span className="hidden sm:inline">{selectedLanguage}</span>
                <ChevronDown className="h-3 w-3 opacity-50" />
              </div>
              <div className="absolute right-0 top-full z-[60] mt-1 hidden w-48 origin-top-right rounded-md border border-zinc-200 bg-[var(--bg-main)] p-1 shadow-xl group-hover:block dark:border-zinc-800">
                {(['English', 'Mandarin Chinese', 'Hindi', 'Spanish', 'French'] as Language[]).map((lang) => (
                  <button
                    key={lang}
                    onClick={() => setSelectedLanguage(lang)}
                    className={cn(
                      "flex w-full items-center px-3 py-2 text-left font-mono text-xs transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-900 rounded-sm",
                      selectedLanguage === lang ? "text-[var(--accent)] font-bold" : "text-[var(--text-muted)]"
                    )}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>

            <div className="h-4 w-px bg-zinc-200 dark:bg-zinc-800" />

            <motion.button 
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="flex items-center space-x-2 rounded-md px-2 py-1.5 font-mono text-xs text-[var(--text-muted)] transition-colors hover:bg-zinc-100 hover:text-[var(--text-main)] dark:hover:bg-zinc-900 sm:px-3"
              title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              initial={false}
              animate={{
                backgroundColor: isDarkMode ? 'rgba(24, 24, 27, 0)' : 'rgba(244, 244, 245, 1)',
              }}
            >
              <motion.div
                initial={false}
                animate={{ rotate: isDarkMode ? 0 : 180 }}
                transition={{ type: 'spring', damping: 10 }}
              >
                {isDarkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </motion.div>
              <span className="hidden sm:inline">{isDarkMode ? 'Light' : 'Dark'}</span>
            </motion.button>
            <div className="h-4 w-px bg-zinc-200 dark:bg-zinc-800" />
            <button 
              onClick={() => setIsHistoryOpen(true)}
              className="flex items-center space-x-2 rounded-md px-2 py-1.5 font-mono text-xs text-[var(--text-muted)] transition-colors hover:bg-zinc-100 hover:text-[var(--text-main)] dark:hover:bg-zinc-900 sm:px-3"
            >
              <MessageSquare className="h-4 w-4" />
              <span className="hidden sm:inline">History</span>
            </button>
          </div>
        </header>

        {/* Chat Content */}
        <div className="flex-1 overflow-hidden flex flex-col">
          {messages.length === 0 ? (
            <EmptyState onAction={handleSendMessage} />
          ) : (
            <ChatList messages={messages} isLoading={isLoading} loadingText={loadingText} />
          )}
        </div>

        {/* Input Area */}
        <ChatInput onSend={handleSendMessage} disabled={isLoading} language={selectedLanguage} />
        
        {/* Decorative elements */}
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-emerald-500/20 to-transparent" />
      </main>
      
      {/* Mobile Schema Overlay */}
      {!isSidebarOpen && (
        <motion.div 
          className="fixed bottom-24 right-6 lg:hidden"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <button 
            onClick={() => setIsSidebarOpen(true)}
            className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-600 text-white shadow-lg shadow-emerald-900/20"
          >
            <Menu className="h-6 w-6" />
          </button>
        </motion.div>
      )}

      {/* History View Modal */}
      <AnimatePresence>
        {isHistoryOpen && (
          <HistoryView
            sessions={sessions}
            onSelect={handleSelectSession}
            onDelete={deleteSession}
            onClose={() => setIsHistoryOpen(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <SchemaProvider>
      <ChatContainer />
    </SchemaProvider>
  );
}

